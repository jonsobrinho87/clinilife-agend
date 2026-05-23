'use client'

import { useState, useMemo } from 'react'
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Plus, TrendingUp, TrendingDown, DollarSign, AlertCircle, ChevronLeft, ChevronRight, CheckCircle, Clock, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LancamentoDialog } from './lancamento-dialog'
import { formatCurrency, cn } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface FinanceiroDashboardProps {
  initialLancamentos: any[]
  pacientes: any[]
}

const STATUS_CONFIG: Record<string, { label: string; class: string }> = {
  pendente: { label: 'Pendente', class: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  pago: { label: 'Pago', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
  atrasado: { label: 'Atrasado', class: 'bg-red-500/10 text-red-400 border-red-500/30' },
  cancelado: { label: 'Cancelado', class: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30' },
}

export function FinanceiroDashboard({ initialLancamentos, pacientes }: FinanceiroDashboardProps) {
  const [lancamentos, setLancamentos] = useState<any[]>(initialLancamentos)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedLancamento, setSelectedLancamento] = useState<any>(null)
  const [filterTipo, setFilterTipo] = useState('__all__')
  const [filterStatus, setFilterStatus] = useState('__all__')

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)

  const filteredByMonth = useMemo(() => lancamentos.filter(l => {
    const d = parseISO(l.data_vencimento)
    return d >= monthStart && d <= monthEnd
  }), [lancamentos, monthStart, monthEnd])

  const filtered = useMemo(() => filteredByMonth.filter(l => {
    if (filterTipo !== '__all__' && l.tipo !== filterTipo) return false
    if (filterStatus !== '__all__' && l.status !== filterStatus) return false
    return true
  }), [filteredByMonth, filterTipo, filterStatus])

  const receitas = filteredByMonth.filter(l => l.tipo === 'receita' && l.status === 'pago').reduce((s, l) => s + l.valor, 0)
  const despesas = filteredByMonth.filter(l => l.tipo === 'despesa' && l.status === 'pago').reduce((s, l) => s + l.valor, 0)
  const pendente = filteredByMonth.filter(l => l.status === 'pendente').reduce((s, l) => s + l.valor, 0)
  const inadimplente = filteredByMonth.filter(l => l.status === 'atrasado').reduce((s, l) => s + l.valor, 0)
  const saldo = receitas - despesas

  // Last 6 months chart data
  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(currentMonth, 5 - i)
      const ms = startOfMonth(month)
      const me = endOfMonth(month)
      const monthLancs = lancamentos.filter(l => {
        const d = parseISO(l.data_vencimento)
        return d >= ms && d <= me
      })
      const rec = monthLancs.filter(l => l.tipo === 'receita' && l.status === 'pago').reduce((s, l) => s + l.valor, 0)
      const desp = monthLancs.filter(l => l.tipo === 'despesa' && l.status === 'pago').reduce((s, l) => s + l.valor, 0)
      return {
        name: format(month, 'MMM', { locale: ptBR }),
        receitas: rec,
        despesas: desp,
      }
    })
  }, [lancamentos, currentMonth])

  function handleSaved(l: any) {
    setLancamentos(prev => {
      const idx = prev.findIndex(x => x.id === l.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = l
        return next
      }
      return [l, ...prev]
    })
  }

  async function markAsPaid(id: string) {
    const res = await fetch('/api/financeiro', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'pago', data_pagamento: new Date().toISOString().slice(0, 10) }),
    })
    if (res.ok) {
      const json = await res.json()
      handleSaved(json)
    }
  }

  return (
    <div className="space-y-5">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(m => subMonths(m, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-semibold min-w-[120px] text-center capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(m => {
            const next = new Date(m)
            next.setMonth(next.getMonth() + 1)
            return next
          })}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <Button size="sm" onClick={() => { setSelectedLancamento(null); setDialogOpen(true) }}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Novo lançamento
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-medium">Receitas pagas</span>
          </div>
          <p className="text-xl font-bold text-emerald-400">{formatCurrency(receitas)}</p>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 text-red-400 mb-1">
            <TrendingDown className="w-4 h-4" />
            <span className="text-xs font-medium">Despesas pagas</span>
          </div>
          <p className="text-xl font-bold text-red-400">{formatCurrency(despesas)}</p>
        </div>
        <div className={cn('rounded-xl border p-4', saldo >= 0 ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5')}>
          <div className={cn('flex items-center gap-2 mb-1', saldo >= 0 ? 'text-emerald-400' : 'text-red-400')}>
            <DollarSign className="w-4 h-4" />
            <span className="text-xs font-medium">Saldo do mês</span>
          </div>
          <p className={cn('text-xl font-bold', saldo >= 0 ? 'text-emerald-400' : 'text-red-400')}>
            {saldo >= 0 ? '+' : ''}{formatCurrency(saldo)}
          </p>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 text-red-400 mb-1">
            <AlertCircle className="w-4 h-4" />
            <span className="text-xs font-medium">Inadimplência</span>
          </div>
          <p className="text-xl font-bold text-red-400">{formatCurrency(inadimplente)}</p>
          {pendente > 0 && <p className="text-[10px] text-amber-400 mt-0.5">{formatCurrency(pendente)} pendente</p>}
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold mb-4">Receitas vs Despesas — Últimos 6 meses</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barSize={14} barCategoryGap="30%">
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} tickFormatter={(v: any) => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(v: any, name: any) => [formatCurrency(Number(v)), name === 'receitas' ? 'Receitas' : 'Despesas']}
              contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="receitas" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Filters + table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Select value={filterTipo} onValueChange={setFilterTipo}>
            <SelectTrigger className="h-8 text-xs w-[130px]">
              <SelectValue placeholder="Tipo..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos tipos</SelectItem>
              <SelectItem value="receita">Receitas</SelectItem>
              <SelectItem value="despesa">Despesas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="h-8 text-xs w-[130px]">
              <SelectValue placeholder="Status..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos status</SelectItem>
              <SelectItem value="pendente">Pendente</SelectItem>
              <SelectItem value="pago">Pago</SelectItem>
              <SelectItem value="atrasado">Atrasado</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} lançamento{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="rounded-xl border border-border overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-0 text-[10px] font-medium text-muted-foreground bg-muted/30 px-4 py-2 uppercase tracking-wide">
            <span>Descrição</span>
            <span className="text-right pr-4">Valor</span>
            <span className="text-center pr-4">Tipo</span>
            <span className="text-center pr-4">Vencimento</span>
            <span className="text-center">Status</span>
          </div>

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Nenhum lançamento neste mês.
            </div>
          )}

          {filtered.map(l => {
            const status = STATUS_CONFIG[l.status] ?? STATUS_CONFIG.pendente
            return (
              <div
                key={l.id}
                className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-0 px-4 py-3 border-t border-border hover:bg-muted/10 transition-colors items-center"
              >
                <div>
                  <button
                    onClick={() => { setSelectedLancamento(l); setDialogOpen(true) }}
                    className="text-sm font-medium hover:text-primary transition-colors text-left"
                  >
                    {l.descricao}
                  </button>
                  {l.pacientes && (
                    <p className="text-[10px] text-muted-foreground">{l.pacientes.nome}</p>
                  )}
                </div>
                <span className={cn('text-sm font-semibold pr-4', l.tipo === 'receita' ? 'text-emerald-400' : 'text-red-400')}>
                  {l.tipo === 'receita' ? '+' : '-'}{formatCurrency(l.valor)}
                </span>
                <span className="text-[10px] text-muted-foreground pr-4 text-center">{l.tipo}</span>
                <span className="text-[10px] text-muted-foreground pr-4 text-center">
                  {format(parseISO(l.data_vencimento), 'dd/MM')}
                </span>
                <div className="flex items-center gap-1 justify-center">
                  <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border', status.class)}>
                    {status.label}
                  </span>
                  {l.status === 'pendente' && (
                    <button
                      onClick={() => markAsPaid(l.id)}
                      title="Marcar como pago"
                      className="text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <LancamentoDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setSelectedLancamento(null) }}
        lancamento={selectedLancamento}
        pacientes={pacientes}
        onSaved={handleSaved}
      />
    </div>
  )
}
