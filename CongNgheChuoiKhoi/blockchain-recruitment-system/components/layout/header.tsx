"use client"

import Link from "next/link"
import { useWeb3 } from "@/lib/web3/context"
import { ROLES } from "@/lib/web3/config"
import { ConnectWallet } from "@/components/web3/connect-wallet"
import { ContractConfig } from "@/components/web3/contract-config"
import { Button } from "@/components/ui/button"
import { Boxes, User, Building2, Shield, Home } from "lucide-react"

export function Header() {
  const { isConnected, userRole } = useWeb3()

  const getDashboardLink = () => {
    switch (userRole) {
      case ROLES.CANDIDATE:
        return "/candidate"
      case ROLES.EMPLOYER:
        return "/employer"
      case ROLES.ISSUER:
        return "/issuer"
      default:
        return "/"
    }
  }

  const getDashboardIcon = () => {
    switch (userRole) {
      case ROLES.CANDIDATE:
        return <User className="h-4 w-4" />
      case ROLES.EMPLOYER:
        return <Building2 className="h-4 w-4" />
      case ROLES.ISSUER:
        return <Shield className="h-4 w-4" />
      default:
        return <Home className="h-4 w-4" />
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Boxes className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold text-foreground">RecruitChain</span>
          </Link>

          {isConnected && userRole !== ROLES.NONE && (
            <nav className="hidden md:flex items-center gap-1">
              <Button
                variant="ghost"
                asChild
                className="text-muted-foreground hover:text-foreground hover:bg-secondary"
              >
                <Link href={getDashboardLink()} className="gap-2">
                  {getDashboardIcon()}
                  Dashboard
                </Link>
              </Button>
              <Button
                variant="ghost"
                asChild
                className="text-muted-foreground hover:text-foreground hover:bg-secondary"
              >
                <Link href="/jobs">Jobs</Link>
              </Button>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ContractConfig />
          <ConnectWallet />
        </div>
      </div>
    </header>
  )
}
