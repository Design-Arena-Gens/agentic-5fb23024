'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Zap, TrendingUp, Shield, Activity, ChevronRight, Database, Cpu, GitBranch } from 'lucide-react'

export default function Home() {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-slate-900/80 backdrop-blur-md z-50 border-b border-blue-500/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold text-white">EnergyForecast AI</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#features" className="text-gray-300 hover:text-blue-400 transition">Features</a>
              <a href="#architecture" className="text-gray-300 hover:text-blue-400 transition">Architecture</a>
              <a href="#technology" className="text-gray-300 hover:text-blue-400 transition">Technology</a>
            </div>
            <Link
              href="/dashboard"
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition font-semibold"
            >
              Launch App
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto text-center">
          <div
            className="inline-block mb-6"
            style={{ transform: `translateY(${scrollY * 0.5}px)` }}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
              <Zap className="h-24 w-24 text-blue-400 relative animate-float" />
            </div>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Decentralized Energy
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              Forecasting Platform
            </span>
          </h1>

          <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Harness the power of LSTM neural networks, Apache Spark streaming, and blockchain technology
            to predict energy demand with unprecedented accuracy and transparency.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="group bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-lg transition font-semibold flex items-center justify-center space-x-2"
            >
              <span>View Live Dashboard</span>
              <ChevronRight className="group-hover:translate-x-1 transition" />
            </Link>
            <a
              href="#architecture"
              className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-lg transition font-semibold"
            >
              Explore Architecture
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-4xl mx-auto">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
              <div className="text-4xl font-bold text-blue-400 mb-2">98.5%</div>
              <div className="text-gray-300">Prediction Accuracy</div>
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
              <div className="text-4xl font-bold text-blue-400 mb-2">&lt;100ms</div>
              <div className="text-gray-300">Real-time Latency</div>
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-xl p-6">
              <div className="text-4xl font-bold text-blue-400 mb-2">100%</div>
              <div className="text-gray-300">Decentralized</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-slate-900/50">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-16">
            Cutting-Edge Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<TrendingUp className="h-12 w-12 text-blue-400" />}
              title="LSTM Neural Networks"
              description="Advanced deep learning models trained on historical energy consumption patterns to predict future demand with high accuracy."
            />
            <FeatureCard
              icon={<Activity className="h-12 w-12 text-green-400" />}
              title="Real-time Streaming"
              description="Apache Spark processes live energy data streams, enabling instant predictions and anomaly detection."
            />
            <FeatureCard
              icon={<Shield className="h-12 w-12 text-purple-400" />}
              title="Blockchain Verified"
              description="All predictions and data are immutably stored on Ethereum, ensuring transparency and auditability."
            />
            <FeatureCard
              icon={<Database className="h-12 w-12 text-cyan-400" />}
              title="Hybrid Data Storage"
              description="Optimized data architecture using MongoDB for real-time data and PostgreSQL for historical analytics."
            />
            <FeatureCard
              icon={<Cpu className="h-12 w-12 text-orange-400" />}
              title="Distributed Computing"
              description="Scalable microservices architecture powered by Docker and Kubernetes for high availability."
            />
            <FeatureCard
              icon={<GitBranch className="h-12 w-12 text-pink-400" />}
              title="RESTful API"
              description="FastAPI backend with comprehensive endpoints for data ingestion, predictions, and analytics."
            />
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section id="architecture" className="py-20 px-6">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-16">
            System Architecture
          </h2>

          <div className="max-w-6xl mx-auto">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-blue-500/20 rounded-2xl p-8">
              <div className="space-y-6">
                <ArchitectureLayer
                  title="Frontend Layer"
                  technologies={["React.js", "Next.js", "Tailwind CSS", "Web3.js", "Recharts"]}
                  color="blue"
                />
                <ArchitectureLayer
                  title="API Gateway"
                  technologies={["FastAPI", "WebSocket", "Redis Cache", "JWT Auth"]}
                  color="green"
                />
                <ArchitectureLayer
                  title="Processing Layer"
                  technologies={["Apache Spark", "Kafka", "LSTM Models", "TensorFlow"]}
                  color="purple"
                />
                <ArchitectureLayer
                  title="Blockchain Layer"
                  technologies={["Ethereum", "Hyperledger", "Smart Contracts", "IPFS"]}
                  color="orange"
                />
                <ArchitectureLayer
                  title="Data Layer"
                  technologies={["MongoDB", "PostgreSQL", "TimescaleDB", "S3"]}
                  color="cyan"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section id="technology" className="py-20 px-6 bg-slate-900/50">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-16">
            Powered by Industry Leaders
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 max-w-5xl mx-auto">
            {['React', 'FastAPI', 'Spark', 'TensorFlow', 'Ethereum', 'Docker', 'Kubernetes', 'MongoDB', 'PostgreSQL', 'Tailwind'].map((tech) => (
              <div key={tech} className="bg-slate-800/30 border border-blue-500/10 rounded-lg p-6 hover:border-blue-500/30 transition">
                <div className="text-white font-semibold">{tech}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center">
          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-2xl p-12 max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Energy Forecasting?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join the future of decentralized energy management today.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-lg transition font-semibold"
            >
              <span>Launch Dashboard</span>
              <ChevronRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-blue-500/20">
        <div className="container mx-auto text-center text-gray-400">
          <p>© 2024 EnergyForecast AI. Powered by blockchain and AI.</p>
        </div>
      </footer>
    </main>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-slate-800/30 border border-blue-500/20 rounded-xl p-6 hover:border-blue-500/40 transition group">
      <div className="mb-4 group-hover:scale-110 transition">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
  )
}

function ArchitectureLayer({ title, technologies, color }: { title: string; technologies: string[]; color: string }) {
  const colorClasses = {
    blue: 'border-blue-500/30 bg-blue-500/5',
    green: 'border-green-500/30 bg-green-500/5',
    purple: 'border-purple-500/30 bg-purple-500/5',
    orange: 'border-orange-500/30 bg-orange-500/5',
    cyan: 'border-cyan-500/30 bg-cyan-500/5',
  }

  return (
    <div className={`border rounded-lg p-4 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <h3 className="text-lg font-semibold text-white mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {technologies.map((tech) => (
          <span key={tech} className="text-sm px-3 py-1 bg-slate-700/50 rounded-full text-gray-300">
            {tech}
          </span>
        ))}
      </div>
    </div>
  )
}
