'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

const MOCK_DATA = [
  { mes: 'Jan', receitas: 18000, despesas: 9000 },
  { mes: 'Fev', receitas: 21000, despesas: 10500 },
  { mes: 'Mar', receitas: 19500, despesas: 9800 },
  { mes: 'Abr', receitas: 23000, despesas: 11000 },
  { mes: 'Mai', receitas: 24500, despesas: 12340 },
  { mes: 'Jun', receitas: 22000, despesas: 10800 },
]

export function GraficoFaturamento({ clinicaId }: { clinicaId: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Evolução do Faturamento</CardTitle>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              Receitas
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive/60 inline-block" />
              Despesas
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={MOCK_DATA} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="mes" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(v: any) => formatCurrency(Number(v))}
            />
            <Bar dataKey="receitas" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
            <Bar dataKey="despesas" fill="hsl(var(--destructive) / 0.5)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
