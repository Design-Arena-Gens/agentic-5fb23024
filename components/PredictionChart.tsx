'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface PredictionChartProps {
  data: any[]
}

export default function PredictionChart({ data }: PredictionChartProps) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="time" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px'
          }}
          labelStyle={{ color: '#f1f5f9' }}
        />
        <Legend />
        <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2} dot={false} name="Actual Load" />
        <Line type="monotone" dataKey="predicted" stroke="#10b981" strokeWidth={2} dot={false} name="Predicted Load" />
      </LineChart>
    </ResponsiveContainer>
  )
}
