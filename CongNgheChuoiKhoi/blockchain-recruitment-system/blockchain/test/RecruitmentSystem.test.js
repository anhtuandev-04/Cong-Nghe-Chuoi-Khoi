const { expect } = require("chai")
const { ethers } = require("hardhat")

describe("RecruitmentSystem", () => {
  let recruitmentSystem
  let roleManager, jobPosting, cvManager, verificationManager
  let owner, candidate, employer, issuer

  beforeEach(async () => {
    ;[owner, candidate, employer, issuer] = await ethers.getSigners()

    // Deploy main system
    const RecruitmentSystem = await ethers.getContractFactory("RecruitmentSystem")
    recruitmentSystem = await RecruitmentSystem.deploy()

    // Get sub-contract addresses
    const [roleManagerAddr, jobPostingAddr, cvManagerAddr, verificationManagerAddr] =
      await recruitmentSystem.getContractAddresses()

    // Attach to sub-contracts
    roleManager = await ethers.getContractAt("RoleManager", roleManagerAddr)
    jobPosting = await ethers.getContractAt("JobPosting", jobPostingAddr)
    cvManager = await ethers.getContractAt("CVManager", cvManagerAddr)
    verificationManager = await ethers.getContractAt("VerificationManager", verificationManagerAddr)
  })

  describe("RoleManager", () => {
    it("Should register a candidate", async () => {
      await roleManager.connect(candidate).registerRole(1, "John Doe", "john@email.com")
      expect(await roleManager.isCandidate(candidate.address)).to.equal(true)
    })

    it("Should register an employer", async () => {
      await roleManager.connect(employer).registerRole(2, "Tech Corp", "hr@tech.com")
      expect(await roleManager.isEmployer(employer.address)).to.equal(true)
    })

    it("Should register an issuer", async () => {
      await roleManager.connect(issuer).registerRole(3, "University", "verify@uni.edu")
      expect(await roleManager.isIssuer(issuer.address)).to.equal(true)
    })

    it("Should not allow duplicate registration", async () => {
      await roleManager.connect(candidate).registerRole(1, "John", "john@email.com")
      await expect(roleManager.connect(candidate).registerRole(2, "John Corp", "john@corp.com")).to.be.revertedWith(
        "User already has a role",
      )
    })
  })

  describe("JobPosting", () => {
    beforeEach(async () => {
      await roleManager.connect(employer).registerRole(2, "Tech Corp", "hr@tech.com")
    })

    it("Should create a job posting", async () => {
      await jobPosting
        .connect(employer)
        .createJob("Developer", "Build apps", "3 years experience", "Remote", ethers.parseEther("0.1"))

      const job = await jobPosting.getJob(1)
      expect(job.title).to.equal("Developer")
      expect(job.employer).to.equal(employer.address)
    })

    it("Should only allow employers to create jobs", async () => {
      await expect(jobPosting.connect(candidate).createJob("Dev", "Build", "Exp", "Remote", 100)).to.be.revertedWith(
        "Only employers can perform this action",
      )
    })
  })

  describe("CVManager", () => {
    beforeEach(async () => {
      await roleManager.connect(candidate).registerRole(1, "John Doe", "john@email.com")
      await roleManager.connect(employer).registerRole(2, "Tech Corp", "hr@tech.com")
    })

    it("Should upload a CV", async () => {
      await cvManager.connect(candidate).uploadCV("QmIPFSHash123", "0xContentHash", "My CV", "Experienced developer")

      const cv = await cvManager.getCV(1)
      expect(cv.candidate).to.equal(candidate.address)
      expect(cv.ipfsHash).to.equal("QmIPFSHash123")
    })

    it("Should apply to a job", async () => {
      // Upload CV
      await cvManager.connect(candidate).uploadCV("QmIPFSHash123", "0xContentHash", "My CV", "Summary")

      // Create job
      await jobPosting.connect(employer).createJob("Developer", "Build apps", "Experience", "Remote", 100)

      // Apply
      await cvManager.connect(candidate).applyToJob(1, 1)

      const application = await cvManager.getApplication(1)
      expect(application.candidate).to.equal(candidate.address)
      expect(application.jobId).to.equal(1n)
    })
  })

  describe("VerificationManager", () => {
    beforeEach(async () => {
      await roleManager.connect(candidate).registerRole(1, "John Doe", "john@email.com")
      await roleManager.connect(employer).registerRole(2, "Tech Corp", "hr@tech.com")
      await roleManager.connect(issuer).registerRole(3, "University", "verify@uni.edu")

      // Upload CV and create job
      await cvManager.connect(candidate).uploadCV("QmHash", "0xHash", "CV", "Summary")
      await jobPosting.connect(employer).createJob("Dev", "Build", "Exp", "Remote", 100)
      await cvManager.connect(candidate).applyToJob(1, 1)
    })

    it("Should create verification request", async () => {
      await cvManager.connect(employer).requestVerification(1)
      await verificationManager.connect(employer).createVerificationRequest(1)

      const verification = await verificationManager.getVerificationRequest(1)
      expect(verification.applicationId).to.equal(1n)
    })

    it("Should allow issuer to claim and complete verification", async () => {
      await cvManager.connect(employer).requestVerification(1)
      await verificationManager.connect(employer).createVerificationRequest(1)

      await verificationManager.connect(issuer).claimVerification(1)
      await verificationManager.connect(issuer).completeVerification(1, true, "Verified OK")

      const verification = await verificationManager.getVerificationRequest(1)
      expect(verification.status).to.equal(2) // Approved
    })
  })

  describe("System Stats", () => {
    it("Should return correct system statistics", async () => {
      await roleManager.connect(candidate).registerRole(1, "John", "john@email.com")
      await roleManager.connect(employer).registerRole(2, "Corp", "corp@email.com")
      await roleManager.connect(issuer).registerRole(3, "Uni", "uni@email.com")

      const stats = await recruitmentSystem.getSystemStats()
      expect(stats.totalCandidates).to.equal(1n)
      expect(stats.totalEmployers).to.equal(1n)
      expect(stats.totalIssuers).to.equal(1n)
    })
  })
})
