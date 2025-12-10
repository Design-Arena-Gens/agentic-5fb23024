'use client'

import { Wallet } from 'lucide-react'

interface WalletButtonProps {
  account: string | null
  connect: () => void
  disconnect: () => void
}

export default function WalletButton({ account, connect, disconnect }: WalletButtonProps) {
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (account) {
    return (
      <button
        onClick={disconnect}
        className="flex items-center space-x-2 bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-2 rounded-lg hover:bg-green-500/30 transition"
      >
        <Wallet className="h-5 w-5" />
        <span className="font-mono">{formatAddress(account)}</span>
      </button>
    )
  }

  return (
    <button
      onClick={connect}
      className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
    >
      <Wallet className="h-5 w-5" />
      <span>Connect Wallet</span>
    </button>
  )
}
