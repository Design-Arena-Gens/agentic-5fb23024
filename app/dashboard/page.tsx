'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Zap, TrendingUp, Activity, Database, AlertCircle,
  Wallet, ChevronLeft, RefreshCw, Download, Settings
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useWeb3 } from '@/components/Web3Provider'
import MetricsCard from '@/components/MetricsCard'
import PredictionChart from '@/components/PredictionChart'
import WalletButton from '@/components/WalletButton'

export default function Dashboard() {
  const { account, connect, disconnect } = useWeb3()
  const [loading, setLoading] = useState(false)
  const [predictions, setPredictions] = useState<any[]>([])
  const [metrics, setMetrics] = useState({
    currentLoad: 0,
    predictedLoad: 0,
    accuracy: 0,
    anomalies: 0
  })

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      // Simulate API call
      const mockData = generateMockData()
      setPredictions(mockData.predictions)
      setMetrics(mockData.metrics)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  const handleRefresh = async () => {
    setLoading(true)
    await fetchData()
    setTimeout(() => setLoading(false), 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900/80 backdrop-blur-md border-b border-blue-500/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/" className="flex items-center space-x-2 text-gray-300 hover:text-white transition">
                <ChevronLeft className="h-5 w-5" />
                <span>Back</span>
              </Link>
              <div className="flex items-center space-x-2">
                <Zap className="h-8 w-8 text-blue-400" />
                <span className="text-xl font-bold text-white">Energy Dashboard</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleRefresh}
                className={`p-2 text-gray-300 hover:text-white transition ${loading ? 'animate-spin' : ''}`}
              >
                <RefreshCw className="h-5 w-5" />
              </button>
              <WalletButton account={account} connect={connect} disconnect={disconnect} />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricsCard
            icon={<Activity className="h-6 w-6" />}
            title="Current Load"
            value={`${metrics.currentLoad.toFixed(2)} MW`}
            change="+5.2%"
            trend="up"
            color="blue"
          />
          <MetricsCard
            icon={<TrendingUp className="h-6 w-6" />}
            title="Predicted Load"
            value={`${metrics.predictedLoad.toFixed(2)} MW`}
            change="+3.8%"
            trend="up"
            color="green"
          />
          <MetricsCard
            icon={<Database className="h-6 w-6" />}
            title="Model Accuracy"
            value={`${metrics.accuracy.toFixed(1)}%`}
            change="+0.3%"
            trend="up"
            color="purple"
          />
          <MetricsCard
            icon={<AlertCircle className="h-6 w-6" />}
            title="Anomalies Detected"
            value={metrics.anomalies.toString()}
            change="-2"
            trend="down"
            color="orange"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Real-time Predictions */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Real-time Predictions</h2>
              <button className="text-blue-400 hover:text-blue-300 transition">
                <Download className="h-5 w-5" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={predictions}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Area type="monotone" dataKey="actual" stroke="#3b82f6" fill="url(#colorActual)" name="Actual Load (MW)" />
                <Area type="monotone" dataKey="predicted" stroke="#10b981" fill="url(#colorPredicted)" name="Predicted Load (MW)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Hourly Forecast */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">24-Hour Forecast</h2>
              <button className="text-blue-400 hover:text-blue-300 transition">
                <Settings className="h-5 w-5" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={predictions.slice(0, 24)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Bar dataKey="predicted" fill="#3b82f6" name="Forecast (MW)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Model Performance */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Model Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={predictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Legend />
                <Line type="monotone" dataKey="accuracy" stroke="#8b5cf6" name="Accuracy %" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="confidence" stroke="#06b6d4" name="Confidence %" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Energy Distribution */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6">Energy Source Distribution</h2>
            <div className="space-y-4">
              {[
                { name: 'Solar', value: 35, color: 'bg-yellow-500' },
                { name: 'Wind', value: 28, color: 'bg-cyan-500' },
                { name: 'Hydro', value: 20, color: 'bg-blue-500' },
                { name: 'Natural Gas', value: 12, color: 'bg-orange-500' },
                { name: 'Nuclear', value: 5, color: 'bg-purple-500' },
              ].map((source) => (
                <div key={source.name} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">{source.name}</span>
                    <span className="text-white font-semibold">{source.value}%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className={`${source.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${source.value}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Blockchain Transactions */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Recent Blockchain Transactions</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Timestamp</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Transaction Hash</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {generateMockTransactions().map((tx, idx) => (
                  <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition">
                    <td className="py-3 px-4 text-gray-300">{tx.timestamp}</td>
                    <td className="py-3 px-4 text-blue-400 font-mono text-sm">{tx.hash}</td>
                    <td className="py-3 px-4 text-gray-300">{tx.type}</td>
                    <td className="py-3 px-4">
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}

function generateMockData() {
  const predictions = []
  const now = new Date()

  for (let i = 0; i < 48; i++) {
    const time = new Date(now.getTime() - (48 - i) * 30 * 60000)
    const baseLoad = 450 + Math.sin(i / 5) * 100
    predictions.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      actual: baseLoad + (Math.random() - 0.5) * 30,
      predicted: baseLoad + (Math.random() - 0.5) * 20,
      accuracy: 95 + Math.random() * 4,
      confidence: 90 + Math.random() * 8,
    })
  }

  return {
    predictions,
    metrics: {
      currentLoad: 523.45,
      predictedLoad: 534.82,
      accuracy: 98.3,
      anomalies: 3
    }
  }
}

function generateMockTransactions() {
  const types = ['Prediction Stored', 'Model Updated', 'Data Validated', 'Forecast Published']
  return Array.from({ length: 5 }, (_, i) => ({
    timestamp: new Date(Date.now() - i * 300000).toLocaleString(),
    hash: `0x${Math.random().toString(16).slice(2, 18)}...${Math.random().toString(16).slice(2, 6)}`,
    type: types[Math.floor(Math.random() * types.length)],
    status: 'Confirmed'
  }))
}
