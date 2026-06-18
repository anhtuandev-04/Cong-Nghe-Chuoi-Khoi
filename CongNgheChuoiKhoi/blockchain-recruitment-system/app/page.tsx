"use client"

import { useWeb3 } from "@/lib/web3/context"
import { ROLES } from "@/lib/web3/config"
import { RoleRegistration } from "@/components/web3/role-registration"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Boxes, Shield, ArrowRight, CheckCircle2, Wallet, Building2, User } from "lucide-react"

export default function HomePage() {
  const { isConnected, userRole, userInfo } = useWeb3()

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5">
              <Boxes className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Powered by Blockchain Technology</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
              Transparent Recruitment & <span className="text-primary">CV Verification</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              A decentralized platform connecting candidates, employers, and verification organizations with immutable
              credential verification on the blockchain.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {!isConnected ? (
                <Button size="lg" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Wallet className="h-5 w-5" />
                  Connect Wallet to Start
                </Button>
              ) : userRole === ROLES.NONE ? (
                <div className="text-center">
                  <p className="text-muted-foreground mb-4">Register your role to get started</p>
                </div>
              ) : (
                <Button size="lg" asChild className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link
                    href={
                      userRole === ROLES.CANDIDATE
                        ? "/candidate"
                        : userRole === ROLES.EMPLOYER
                          ? "/employer"
                          : "/issuer"
                    }
                  >
                    Go to Dashboard
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Registration Section */}
      {isConnected && userRole === ROLES.NONE && (
        <section className="py-12 border-t border-border">
          <div className="container">
            <div className="mx-auto max-w-md">
              <RoleRegistration />
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 border-t border-border">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">How It Works</h2>
            <p className="mt-4 text-muted-foreground">Three roles, one transparent ecosystem</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-foreground">Candidates</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Upload your CV, apply for jobs, and get your credentials verified on-chain
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Upload CV with hash verification
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Apply to job postings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Track application status
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-foreground">Employers</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Post jobs, review applications, and request CV verification
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Create job postings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Review candidate applications
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Request credential verification
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-foreground">Issuers</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Verify candidate credentials and sign verification transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Review verification requests
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Verify candidate credentials
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Sign blockchain transactions
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-t border-border bg-secondary/30">
        <div className="container">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">100%</div>
              <div className="mt-2 text-sm text-muted-foreground">On-Chain Verification</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">Immutable</div>
              <div className="mt-2 text-sm text-muted-foreground">Credential Records</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">Transparent</div>
              <div className="mt-2 text-sm text-muted-foreground">Hiring Process</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">Secure</div>
              <div className="mt-2 text-sm text-muted-foreground">Data Protection</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
