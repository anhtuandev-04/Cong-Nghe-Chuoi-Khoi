"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import { BrowserProvider, Contract, formatEther, type Signer } from "ethers"
import {
  DEFAULT_CONTRACTS,
  ROLE_MANAGER_ABI,
  JOB_POSTING_ABI,
  CV_MANAGER_ABI,
  VERIFICATION_MANAGER_ABI,
  ROLES,
  ROLE_NAMES,
} from "./config"
import type { JSX } from "react/jsx-runtime"

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (...args: unknown[]) => void) => void
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void
    }
  }
}

interface UserInfo {
  address: string
  role: number
  roleName: string
  name: string
  email: string
  balance: string
}

interface Web3ContextType {
  isConnected: boolean
  isConnecting: boolean
  account: string | null
  chainId: number | null
  balance: string
  userInfo: UserInfo | null
  userRole: number
  roleManager: Contract | null
  jobPosting: Contract | null
  cvManager: Contract | null
  verificationManager: Contract | null
  signer: Signer | null
  connect: () => Promise<void>
  disconnect: () => void
  refreshUserInfo: () => Promise<void>
  contractAddresses: typeof DEFAULT_CONTRACTS
  setContractAddresses: (addresses: typeof DEFAULT_CONTRACTS) => void
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: ReactNode }): JSX.Element {
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [isConnecting, setIsConnecting] = useState<boolean>(false)
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [balance, setBalance] = useState<string>("0")
  const [signer, setSigner] = useState<Signer | null>(null)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [userRole, setUserRole] = useState<number>(ROLES.NONE)

  const [roleManager, setRoleManager] = useState<Contract | null>(null)
  const [jobPosting, setJobPosting] = useState<Contract | null>(null)
  const [cvManager, setCvManager] = useState<Contract | null>(null)
  const [verificationManager, setVerificationManager] = useState<Contract | null>(null)

  const [contractAddresses, setContractAddresses] = useState(DEFAULT_CONTRACTS)

  const initializeContracts = useCallback(
    async (signerInstance: Signer) => {
      if (contractAddresses.roleManager) {
        const rm = new Contract(contractAddresses.roleManager, ROLE_MANAGER_ABI, signerInstance)
        setRoleManager(rm)
      }
      if (contractAddresses.jobPosting) {
        const jp = new Contract(contractAddresses.jobPosting, JOB_POSTING_ABI, signerInstance)
        setJobPosting(jp)
      }
      if (contractAddresses.cvManager) {
        const cm = new Contract(contractAddresses.cvManager, CV_MANAGER_ABI, signerInstance)
        setCvManager(cm)
      }
      if (contractAddresses.verificationManager) {
        const vm = new Contract(contractAddresses.verificationManager, VERIFICATION_MANAGER_ABI, signerInstance)
        setVerificationManager(vm)
      }
    },
    [contractAddresses],
  )

  const refreshUserInfo = useCallback(async () => {
    if (!account || !roleManager) return

    try {
      const info = await roleManager.getUserInfo(account)
      const role = Number(info.role)

      setUserRole(role)
      setUserInfo({
        address: account,
        role: role,
        roleName: ROLE_NAMES[role as keyof typeof ROLE_NAMES] || "Unknown",
        name: info.name,
        email: info.email,
        balance: balance,
      })
    } catch (error) {
      console.error("Error fetching user info:", error)
      setUserRole(ROLES.NONE)
      setUserInfo({
        address: account,
        role: ROLES.NONE,
        roleName: ROLE_NAMES[ROLES.NONE],
        name: "",
        email: "",
        balance: balance,
      })
    }
  }, [account, roleManager, balance])

  const connect = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      alert("Please install MetaMask!")
      return
    }

    setIsConnecting(true)

    try {
      const provider = new BrowserProvider(window.ethereum)
      const accounts = await provider.send("eth_requestAccounts", [])
      const network = await provider.getNetwork()
      const signerInstance = await provider.getSigner()
      const balanceWei = await provider.getBalance(accounts[0])

      setAccount(accounts[0])
      setChainId(Number(network.chainId))
      setBalance(formatEther(balanceWei))
      setSigner(signerInstance)
      setIsConnected(true)

      await initializeContracts(signerInstance)
    } catch (error) {
      console.error("Error connecting wallet:", error)
    } finally {
      setIsConnecting(false)
    }
  }, [initializeContracts])

  const disconnect = useCallback(() => {
    setIsConnected(false)
    setAccount(null)
    setChainId(null)
    setBalance("0")
    setSigner(null)
    setUserInfo(null)
    setUserRole(ROLES.NONE)
    setRoleManager(null)
    setJobPosting(null)
    setCvManager(null)
    setVerificationManager(null)
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return

    const handleAccountsChanged = (accounts: unknown) => {
      const accs = accounts as string[]
      if (accs.length === 0) {
        disconnect()
      } else if (accs[0] !== account) {
        setAccount(accs[0])
      }
    }

    const handleChainChanged = (newChainId: unknown) => {
      setChainId(Number.parseInt(newChainId as string, 16))
      window.location.reload()
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
      window.ethereum?.removeListener("chainChanged", handleChainChanged)
    }
  }, [account, disconnect])

  useEffect(() => {
    if (account && roleManager) {
      refreshUserInfo()
    }
  }, [account, roleManager, refreshUserInfo])

  useEffect(() => {
    const autoConnect = async () => {
      if (typeof window === "undefined" || !window.ethereum) return

      try {
        const provider = new BrowserProvider(window.ethereum)
        const accounts = await provider.listAccounts()

        if (accounts.length > 0) {
          await connect()
        }
      } catch (error) {
        console.error("Auto-connect failed:", error)
      }
    }

    autoConnect()
  }, [connect])

  const contextValue: Web3ContextType = {
    isConnected: isConnected,
    isConnecting: isConnecting,
    account: account,
    chainId: chainId,
    balance: balance,
    userInfo: userInfo,
    userRole: userRole,
    roleManager: roleManager,
    jobPosting: jobPosting,
    cvManager: cvManager,
    verificationManager: verificationManager,
    signer: signer,
    connect: connect,
    disconnect: disconnect,
    refreshUserInfo: refreshUserInfo,
    contractAddresses: contractAddresses,
    setContractAddresses: setContractAddresses,
  }

  return <Web3Context.Provider value={contextValue}>{children}</Web3Context.Provider>
}

export function useWeb3(): Web3ContextType {
  const context = useContext(Web3Context)
  if (context === undefined) {
    throw new Error("useWeb3 must be used within a Web3Provider")
  }
  return context
}
