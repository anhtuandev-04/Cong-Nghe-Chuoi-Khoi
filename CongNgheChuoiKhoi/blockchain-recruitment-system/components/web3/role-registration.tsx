"use client"

import type React from "react"

import { useState } from "react"
import { useWeb3 } from "@/lib/web3/context"
import { useRoleManager } from "@/lib/web3/hooks"
import { ROLES, ROLE_NAMES } from "@/lib/web3/config"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { User, Building2, Shield, Loader2 } from "lucide-react"

const roleIcons = {
  [ROLES.CANDIDATE]: User,
  [ROLES.EMPLOYER]: Building2,
  [ROLES.ISSUER]: Shield,
}

export function RoleRegistration() {
  const { userRole, isConnected } = useWeb3()
  const { registerRole, isLoading, error } = useRoleManager()

  const [selectedRole, setSelectedRole] = useState<string>("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRole || !name || !email) return

    const success = await registerRole(Number.parseInt(selectedRole), name, email)
    if (success) {
      setSelectedRole("")
      setName("")
      setEmail("")
    }
  }

  if (!isConnected) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Registration</CardTitle>
          <CardDescription className="text-muted-foreground">Please connect your wallet first</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (userRole !== ROLES.NONE) {
    const Icon = roleIcons[userRole as keyof typeof roleIcons] || User
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Icon className="h-5 w-5 text-primary" />
            Already Registered
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            You are registered as:{" "}
            <span className="text-primary font-medium">{ROLE_NAMES[userRole as keyof typeof ROLE_NAMES]}</span>
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Register Your Role</CardTitle>
        <CardDescription className="text-muted-foreground">Choose your role in the recruitment system</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="role" className="text-foreground">
              Role
            </Label>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger className="bg-input border-border text-foreground">
                <SelectValue placeholder="Select your role" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value={String(ROLES.CANDIDATE)} className="text-foreground hover:bg-secondary">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>Candidate - Job Seeker</span>
                  </div>
                </SelectItem>
                <SelectItem value={String(ROLES.EMPLOYER)} className="text-foreground hover:bg-secondary">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    <span>Employer - Hiring Manager</span>
                  </div>
                </SelectItem>
                <SelectItem value={String(ROLES.ISSUER)} className="text-foreground hover:bg-secondary">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    <span>Issuer - Verification Organization</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground">
              Name / Organization
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name or organization"
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isLoading || !selectedRole || !name || !email}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registering...
              </>
            ) : (
              "Register"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
