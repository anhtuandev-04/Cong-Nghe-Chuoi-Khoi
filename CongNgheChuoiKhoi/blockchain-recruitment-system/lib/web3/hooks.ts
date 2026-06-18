"use client"

import { useState } from "react"
import { useWeb3 } from "./context"

// Hook for Role Management
export function useRoleManager() {
  const { roleManager, account, refreshUserInfo } = useWeb3()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const registerRole = async (role: number, name: string, email: string) => {
    if (!roleManager) {
      setError("Contract not initialized")
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await roleManager.registerRole(role, name, email)
      await tx.wait()
      await refreshUserInfo()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Registration failed")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  return { registerRole, isLoading, error }
}

// Hook for Job Posting
export function useJobPosting() {
  const { jobPosting, account } = useWeb3()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createJob = async (
    title: string,
    description: string,
    requirements: string,
    location: string,
    salary: string,
  ) => {
    if (!jobPosting) {
      setError("Contract not initialized")
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await jobPosting.createJob(title, description, requirements, location, salary)
      const receipt = await tx.wait()

      // Get job ID from event
      const event = receipt.logs.find((log: { topics: string[] }) => {
        try {
          const parsed = jobPosting.interface.parseLog(log)
          return parsed?.name === "JobCreated"
        } catch {
          return false
        }
      })

      if (event) {
        const parsed = jobPosting.interface.parseLog(event)
        return parsed?.args?.jobId
      }

      return null
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to create job")
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const getActiveJobs = async () => {
    if (!jobPosting) return []

    try {
      const jobs = await jobPosting.getActiveJobs()
      return jobs.map(
        (job: {
          id: bigint
          employer: string
          title: string
          description: string
          requirements: string
          location: string
          salary: string
          isActive: boolean
          createdAt: bigint
          applicationCount: bigint
        }) => ({
          id: Number(job.id),
          employer: job.employer,
          title: job.title,
          description: job.description,
          requirements: job.requirements,
          location: job.location,
          salary: job.salary.toString(),
          isActive: job.isActive,
          createdAt: Number(job.createdAt),
          applicationCount: Number(job.applicationCount),
        }),
      )
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get jobs")
      return []
    }
  }

  const getEmployerJobs = async (employer: string) => {
    if (!jobPosting) return []

    try {
      const jobIds = await jobPosting.getEmployerJobs(employer)
      const jobs = await Promise.all(
        jobIds.map(async (id: bigint) => {
          const job = await jobPosting.getJob(id)
          return {
            id: Number(job.id),
            employer: job.employer,
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            location: job.location,
            salary: job.salary.toString(),
            isActive: job.isActive,
            createdAt: Number(job.createdAt),
            applicationCount: Number(job.applicationCount),
          }
        }),
      )
      return jobs
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get employer jobs")
      return []
    }
  }

  const deactivateJob = async (jobId: number) => {
    if (!jobPosting) return false

    setIsLoading(true)
    try {
      const tx = await jobPosting.deactivateJob(jobId)
      await tx.wait()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to deactivate job")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  return { createJob, getActiveJobs, getEmployerJobs, deactivateJob, isLoading, error }
}

// Hook for CV Management
export function useCVManager() {
  const { cvManager, account } = useWeb3()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadCV = async (ipfsHash: string, contentHash: string, title: string, summary: string) => {
    if (!cvManager) {
      setError("Contract not initialized")
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await cvManager.uploadCV(ipfsHash, contentHash, title, summary)
      const receipt = await tx.wait()

      const event = receipt.logs.find((log: { topics: string[] }) => {
        try {
          const parsed = cvManager.interface.parseLog(log)
          return parsed?.name === "CVUploaded"
        } catch {
          return false
        }
      })

      if (event) {
        const parsed = cvManager.interface.parseLog(event)
        return parsed?.args?.cvId
      }

      return null
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to upload CV")
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const applyToJob = async (jobId: number, cvId: number) => {
    if (!cvManager) {
      setError("Contract not initialized")
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await cvManager.applyToJob(jobId, cvId)
      const receipt = await tx.wait()

      const event = receipt.logs.find((log: { topics: string[] }) => {
        try {
          const parsed = cvManager.interface.parseLog(log)
          return parsed?.name === "ApplicationSubmitted"
        } catch {
          return false
        }
      })

      if (event) {
        const parsed = cvManager.interface.parseLog(event)
        return parsed?.args?.applicationId
      }

      return null
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to apply")
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const getCandidateCVs = async (candidate: string) => {
    if (!cvManager) return []

    try {
      const cvIds = await cvManager.getCandidateCVs(candidate)
      const cvs = await Promise.all(
        cvIds.map(async (id: bigint) => {
          const cv = await cvManager.getCV(id)
          return {
            id: Number(cv.id),
            candidate: cv.candidate,
            ipfsHash: cv.ipfsHash,
            contentHash: cv.contentHash,
            title: cv.title,
            summary: cv.summary,
            uploadedAt: Number(cv.uploadedAt),
            isVerified: cv.isVerified,
          }
        }),
      )
      return cvs
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get CVs")
      return []
    }
  }

  const getCandidateApplications = async (candidate: string) => {
    if (!cvManager) return []

    try {
      const appIds = await cvManager.getCandidateApplications(candidate)
      const apps = await Promise.all(
        appIds.map(async (id: bigint) => {
          const app = await cvManager.getApplication(id)
          return {
            id: Number(app.id),
            cvId: Number(app.cvId),
            jobId: Number(app.jobId),
            candidate: app.candidate,
            employer: app.employer,
            status: Number(app.status),
            appliedAt: Number(app.appliedAt),
            updatedAt: Number(app.updatedAt),
            employerNote: app.employerNote,
          }
        }),
      )
      return apps
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get applications")
      return []
    }
  }

  const getJobApplications = async (jobId: number) => {
    if (!cvManager) return []

    try {
      const appIds = await cvManager.getJobApplications(jobId)
      const apps = await Promise.all(
        appIds.map(async (id: bigint) => {
          const app = await cvManager.getApplication(id)
          const cv = await cvManager.getCV(app.cvId)
          return {
            id: Number(app.id),
            cvId: Number(app.cvId),
            jobId: Number(app.jobId),
            candidate: app.candidate,
            employer: app.employer,
            status: Number(app.status),
            appliedAt: Number(app.appliedAt),
            updatedAt: Number(app.updatedAt),
            employerNote: app.employerNote,
            cv: {
              title: cv.title,
              summary: cv.summary,
              isVerified: cv.isVerified,
            },
          }
        }),
      )
      return apps
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get job applications")
      return []
    }
  }

  const updateApplicationStatus = async (applicationId: number, status: number, note: string) => {
    if (!cvManager) return false

    setIsLoading(true)
    setError(null)
    try {
      const tx = await cvManager.updateApplicationStatus(applicationId, status, note)
      await tx.wait()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to update status")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const requestVerification = async (applicationId: number) => {
    if (!cvManager) return false

    setIsLoading(true)
    setError(null)
    try {
      const tx = await cvManager.requestVerification(applicationId)
      await tx.wait()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to request verification")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  return {
    uploadCV,
    applyToJob,
    getCandidateCVs,
    getCandidateApplications,
    getJobApplications,
    updateApplicationStatus,
    requestVerification,
    isLoading,
    error,
  }
}

// Hook for Verification Management
export function useVerificationManager() {
  const { verificationManager, cvManager, account } = useWeb3()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createVerificationRequest = async (applicationId: number) => {
    if (!verificationManager) {
      setError("VerificationManager contract not initialized")
      return null
    }

    setIsLoading(true)
    setError(null)

    try {
      const tx = await verificationManager.createVerificationRequest(applicationId)
      const receipt = await tx.wait()

      const event = receipt.logs.find((log: { topics: string[] }) => {
        try {
          const parsed = verificationManager.interface.parseLog(log)
          return parsed?.name === "VerificationCreated"
        } catch {
          return false
        }
      })

      if (event) {
        const parsed = verificationManager.interface.parseLog(event)
        return parsed?.args?.verificationId
      }

      return null
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to create verification request")
      return null
    } finally {
      setIsLoading(false)
    }
  }

  const claimVerification = async (verificationId: number) => {
    if (!verificationManager) return false

    setIsLoading(true)
    setError(null)
    try {
      const tx = await verificationManager.claimVerification(verificationId)
      await tx.wait()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to claim verification")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const completeVerification = async (verificationId: number, isApproved: boolean, note: string) => {
    if (!verificationManager) return false

    setIsLoading(true)
    setError(null)
    try {
      const tx = await verificationManager.completeVerification(verificationId, isApproved, note)
      await tx.wait()
      return true
    } catch (err: unknown) {
      const error = err as { reason?: string; message?: string }
      setError(error.reason || error.message || "Failed to complete verification")
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const getPendingVerifications = async () => {
    if (!verificationManager || !cvManager) return []

    try {
      const verifications = await verificationManager.getPendingVerifications()
      const detailed = await Promise.all(
        verifications.map(
          async (v: {
            id: bigint
            applicationId: bigint
            cvId: bigint
            candidate: string
            employer: string
            assignedIssuer: string
            status: number
            issuerNote: string
            requestedAt: bigint
            completedAt: bigint
          }) => {
            const cv = await cvManager.getCV(v.cvId)
            return {
              id: Number(v.id),
              applicationId: Number(v.applicationId),
              cvId: Number(v.cvId),
              candidate: v.candidate,
              employer: v.employer,
              assignedIssuer: v.assignedIssuer,
              status: Number(v.status),
              issuerNote: v.issuerNote,
              requestedAt: Number(v.requestedAt),
              completedAt: Number(v.completedAt),
              cv: {
                title: cv.title,
                summary: cv.summary,
                ipfsHash: cv.ipfsHash,
              },
            }
          },
        ),
      )
      return detailed
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get pending verifications")
      return []
    }
  }

  const getIssuerVerifications = async (issuer: string) => {
    if (!verificationManager || !cvManager) return []

    try {
      const vIds = await verificationManager.getIssuerVerifications(issuer)
      const verifications = await Promise.all(
        vIds.map(async (id: bigint) => {
          const v = await verificationManager.getVerificationRequest(id)
          const cv = await cvManager.getCV(v.cvId)
          return {
            id: Number(v.id),
            applicationId: Number(v.applicationId),
            cvId: Number(v.cvId),
            candidate: v.candidate,
            employer: v.employer,
            assignedIssuer: v.assignedIssuer,
            status: Number(v.status),
            issuerNote: v.issuerNote,
            requestedAt: Number(v.requestedAt),
            completedAt: Number(v.completedAt),
            cv: {
              title: cv.title,
              summary: cv.summary,
            },
          }
        }),
      )
      return verifications
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get issuer verifications")
      return []
    }
  }

  const getStats = async () => {
    if (!verificationManager) return null

    try {
      const stats = await verificationManager.getStats()
      return {
        totalRequests: Number(stats.totalRequests),
        pendingCount: Number(stats.pendingCount),
        completedCount: Number(stats.completedCount),
        approvedCount: Number(stats.approvedCount),
        rejectedCount: Number(stats.rejectedCount),
      }
    } catch (err: unknown) {
      const error = err as { message?: string }
      setError(error.message || "Failed to get stats")
      return null
    }
  }

  return {
    createVerificationRequest,
    claimVerification,
    completeVerification,
    getPendingVerifications,
    getIssuerVerifications,
    getStats,
    isLoading,
    error,
  }
}
