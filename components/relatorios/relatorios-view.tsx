'use client'

import { useState, useMemo } from 'react'
import { format, parseISO, startOfMonth, endOfMonth, subMonths, eachMonthOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Download, Users, TrendingUp, Calendar, Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

interface RelatoriosViewProps {
  agendamentos: any[]
  lancamentos: any[]
  pacientes: any[]
  evolucoes: any[]
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export function RelatoriosView({ agendamentos, lancamentos, pacientes, evolucoes }: RelatoriosViewProps) {
  const [period, setPeriod] = useState('6')

  const months = useMemo(() => {
    const n = parseInt(period)
    const end = endOfMonth(new Date())
    const start = startOfMonth(subMonths(new Date(), n - 1))
    return eachMonthOfInterval({ start, end })
  }, [period])

  // Occupancy per month
  const ocupacaoData = useMemo(() => months.map(month => {
    const ms = startOfMonth(month)
    const me = endOfMonth(month)
    const monthAgs = agendamentos.filter(ag => {
      const d = parseISO(ag.data_hora_inicio)
      return d >= ms && d <= me
    })
    return {
      name: format(month, 'MMM', { locale: ptBR }),
      total: monthAgs.length,
      presentes: monthAgs.filter(ag => ag.status === 'presente').length,
      faltas: monthAgs.filter(ag => ag.status === 'falta').length,
    }
  }), [agendamentos, months])

  // Revenue per month
  const receitaData = useMemo(() => months.map(month => {
    const ms = startOfMonth(month)
    const me = endOfMonth(month)
    const monthLancs = lancamentos.filter(l => {
      const d = parseISO(l.data_vencimento)
      return d >= ms && d <= me
    })
    return {
      name: format(month, 'MMM', { locale: ptBR }),
      receitas: monthLancs.filter(l => l.tipo === 'receita' && l.status === 'pago').reduce((s, l) => s + l.valor, 0),
      despesas: monthLancs.filter(l => l.tipo === 'despesa' && l.status === 'pago').reduce((s, l) => s + l.valor, 0),
    }
  }), [lancamentos, months])

  // Status distribution
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {}
    agendamentos.forEach(ag => { counts[ag.status] = (counts[ag.status] ?? 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [agendamentos])

  // New patients per month
  const novosData = useMemo(() => months.map(month => {
    const ms = startOfMonth(month)
    const me = endOfMonth(month)
    const novos = pacientes.filter(p => {
      if (!p.created_at) return false
      const d = parseISO(p.created_at)
      return d >= ms && d <= me
    })
    return {
      name: format(month, 'MMM', { locale: ptBR }),
      novos: novos.length,
    }
  }), [pacientes, months])

  // Summary stats
  const totalReceita = lancamentos.filter(l => l.tipo === 'receita' && l.status === 'pago').reduce((s, l) => s + l.valor, 0)
  const totalAgendamentos = agendamentos.length
  const taxaPresenca = totalAgendamentos > 0
    ? Math.round((agendamentos.filter(ag => ag.status === 'presente').length / totalAgendamentos) * 100)
    : 0
  const totalPacientesAtivos = pacientes.filter(p => p.status === 'ativo').length

  function exportCSV() {
    const rows = [
      ['Mês', 'Agendamentos', 'Presentes', 'Faltas', 'Receitas', 'Despesas'],
      ...ocupacaoData.map((o, i) => [
        o.name,
        o.total,
        o.presentes,
        o.faltas,
        receitaData[i]?.receitas ?? 0,
        receitaData[i]?.despesas ?? 0,
      ]),
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${format(new Date(), 'yyyy-MM')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center gap-3">
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="h-8 text-xs w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">Últimos 3 meses</SelectItem>
            <SelectItem value="6">Últimos 6 meses</SelectItem>
            <SelectItem value="12">Último ano</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" className="h-8 ml-auto" onClick={exportCSV}>
          <Download className="w-3.5 h-3.5 mr-1.5" />
          Exportar CSV
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: TrendingUp, label: 'Receita total', value: formatCurrency(totalReceita), color: 'text-emerald-400' },
          { icon: Calendar, label: 'Agendamentos', value: totalAgendamentos.toString(), color: 'text-blue-400' },
          { icon: Activity, label: 'Taxa presença', value: `${taxaPresenca}%`, color: 'text-indigo-400' },
          { icon: Users, label: 'Pacientes ativos', value: totalPacientesAtivos.toString(), color: 'text-teal-400' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className={`flex items-center gap-2 ${color} mb-1`}>
              <Icon className="w-4 h-4" />
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
            </div>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Occupancy chart */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-4">Agendamentos por mês</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ocupacaoData} barSize={12} barCategoryGap="25%">
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="presentes" name="Presentes" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="faltas" name="Faltas" fill="#ef4444" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue chart */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-4">Resultado financeiro</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={receitaData}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} tickFormatter={(v: any) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: any) => formatCurrency(Number(v))}
                contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }}
              />
              <Line type="monotone" dataKey="receitas" name="Receitas" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="despesas" name="Despesas" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status pie */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-4">Distribuição de status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" nameKey="name">
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }} />
              <Legend formatter={(v: any) => <span style={{ fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* New patients */}
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold mb-4">Novos pacientes por mês</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={novosData} barSize={20}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="novos" name="Novos pacientes" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
