"use client"

import { useWeb3 } from "@/lib/web3/context"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Wallet, LogOut, Copy, ExternalLink, ChevronDown } from "lucide-react"

export function ConnectWallet() {
  const { isConnected, isConnecting, account, balance, userInfo, connect, disconnect } = useWeb3()

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account)
    }
  }

  if (!isConnected) {
    return (
      <Button
        onClick={connect}
        disabled={isConnecting}
        className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Wallet className="h-4 w-4" />
        {isConnecting ? "Connecting..." : "Connect Wallet"}
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2 border-border bg-card text-card-foreground hover:bg-secondary">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
            <Wallet className="h-3 w-3 text-primary-foreground" />
          </div>
          <span className="hidden sm:inline">{shortenAddress(account!)}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 bg-card border-border">
        <DropdownMenuLabel className="text-foreground">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium">{userInfo?.name || "Unknown"}</span>
            <span className="text-xs text-muted-foreground">{userInfo?.roleName}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-border" />
        <div className="px-2 py-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Address</span>
            <span className="font-mono text-foreground">{shortenAddress(account!)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Balance</span>
            <span className="font-mono text-foreground">{Number.parseFloat(balance).toFixed(4)} ETH</span>
          </div>
        </div>
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem onClick={copyAddress} className="text-foreground hover:bg-secondary cursor-pointer">
          <Copy className="mr-2 h-4 w-4" />
          Copy Address
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="text-foreground hover:bg-secondary cursor-pointer">
          <a href={`https://etherscan.io/address/${account}`} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="mr-2 h-4 w-4" />
            View on Explorer
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem onClick={disconnect} className="text-destructive hover:bg-destructive/10 cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
