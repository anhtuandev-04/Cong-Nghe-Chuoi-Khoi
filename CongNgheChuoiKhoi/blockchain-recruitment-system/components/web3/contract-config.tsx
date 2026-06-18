"use client"

import { useState } from "react"
import { useWeb3 } from "@/lib/web3/context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Settings, Save } from "lucide-react"

export function ContractConfig() {
  const { contractAddresses, setContractAddresses } = useWeb3()
  const [addresses, setAddresses] = useState(contractAddresses)
  const [open, setOpen] = useState(false)

  const handleSave = () => {
    setContractAddresses(addresses)
    setOpen(false)
    // Reload to re-initialize contracts
    window.location.reload()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="border-border bg-card text-foreground hover:bg-secondary">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">Contract Configuration</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter the deployed contract addresses from your Hardhat deployment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="roleManager" className="text-foreground">
              RoleManager Address
            </Label>
            <Input
              id="roleManager"
              value={addresses.roleManager}
              onChange={(e) => setAddresses({ ...addresses, roleManager: e.target.value })}
              placeholder="0x..."
              className="font-mono text-sm bg-input border-border text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobPosting" className="text-foreground">
              JobPosting Address
            </Label>
            <Input
              id="jobPosting"
              value={addresses.jobPosting}
              onChange={(e) => setAddresses({ ...addresses, jobPosting: e.target.value })}
              placeholder="0x..."
              className="font-mono text-sm bg-input border-border text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvManager" className="text-foreground">
              CVManager Address
            </Label>
            <Input
              id="cvManager"
              value={addresses.cvManager}
              onChange={(e) => setAddresses({ ...addresses, cvManager: e.target.value })}
              placeholder="0x..."
              className="font-mono text-sm bg-input border-border text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="verificationManager" className="text-foreground">
              VerificationManager Address
            </Label>
            <Input
              id="verificationManager"
              value={addresses.verificationManager}
              onChange={(e) => setAddresses({ ...addresses, verificationManager: e.target.value })}
              placeholder="0x..."
              className="font-mono text-sm bg-input border-border text-foreground"
            />
          </div>
        </div>

        <Button onClick={handleSave} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Save className="mr-2 h-4 w-4" />
          Save & Reload
        </Button>
      </DialogContent>
    </Dialog>
  )
}
