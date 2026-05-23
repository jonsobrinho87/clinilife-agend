'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { addDays, startOfWeek, format, isSameDay, parseISO, addWeeks, subWeeks, setHours, setMinutes } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, Clipboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AgendamentoDialog } from './agendamento-dialog'
import { AgendamentoContextMenu } from './agendamento-context-menu'
import { cn } from '@/lib/utils'

const HOUR_START = 7
const HOUR_END = 20

const TIME_SLOTS: { hour: number; minute: number }[] = []
for (let h = HOUR_START; h < HOUR_END; h++) {
  TIME_SLOTS.push({ hour: h, minute: 0 })
  TIME_SLOTS.push({ hour: h, minute: 30 })
}

const STATUS_ROW: Record<string, string> = {
  agendado:   'bg-blue-500/15 hover:bg-blue-500/25 text-blue-100 border-l-2 border-blue-500',
  confirmado: 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-100 border-l-2 border-emerald-500',
  presente:   'bg-teal-600/20 hover:bg-teal-600/30 text-teal-100 border-l-2 border-teal-400',
  falta:      'bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 border-l-2 border-orange-500',
  cancelado:  'bg-zinc-700/20 text-zinc-500 line-through border-l-2 border-zinc-600',
  remarcado:  'bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-l-2 border-amber-500',
}

interface TooltipState {
  ag: any
  top: number
  left: number
}

interface AgendaViewProps {
  initialAgendamentos: any[]
  pacientes: any[]
  professores: any[]
  aparelhos: any[]
  clinicaId: string
  perfil: string
  defaultAparelhoId?: string
}

export function AgendaView({
  initialAgendamentos, pacientes, professores, aparelhos, clinicaId, perfil, defaultAparelhoId,
}: AgendaViewProps) {
  const router = useRouter()
  const [agendamentos, setAgendamentos] = useState<any[]>(initialAgendamentos)
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedAg, setSelectedAg] = useState<any>(null)
  const [defaultSlot, setDefaultSlot] = useState<{ start: Date; end: Date } | null>(null)
  const [filterProfessor, setFilterProfessor] = useState('__all__')
  const [filterAparelho, setFilterAparelho] = useState(defaultAparelhoId ?? '__all__')
  const [filterStatus, setFilterStatus] = useState('__all__')
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const [clipboard, setClipboard] = useState<any | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const weekDays = useMemo(() =>
    Array.from({ length: 5 }, (_, i) => addDays(currentWeekStart, i)),
    [currentWeekStart]
  )

  const filteredAgendamentos = useMemo(() => {
    const weekEnd = addDays(currentWeekStart, 7)
    return agendamentos.filter(ag => {
      const d = parseISO(ag.data_hora_inicio)
      if (d < currentWeekStart || d >= weekEnd) return false
      if (filterProfessor !== '__all__' && ag.professor_id !== filterProfessor) return false
      if (filterAparelho !== '__all__' && ag.aparelho_id !== filterAparelho) return false
      if (filterStatus !== '__all__' && ag.status !== filterStatus) return false
      return true
    })
  }, [agendamentos, currentWeekStart, filterProfessor, filterAparelho, filterStatus])

  function agendamentosForDay(day: Date) {
    return filteredAgendamentos.filter(ag => isSameDay(parseISO(ag.data_hora_inicio), day))
  }

  function slotAgs(dayAgs: any[], hour: number, minute: number) {
    return dayAgs.filter(ag => {
      const d = parseISO(ag.data_hora_inicio)
      return d.getHours() === hour && d.getMinutes() >= minute && d.getMinutes() < minute + 30
    })
  }

  function showFeedback(msg: string) {
    setFeedback(msg)
    setTimeout(() => setFeedback(null), 3000)
  }

  function handleSlotClick(day: Date, hour: number, minute: number) {
    const start = setMinutes(setHours(new Date(day), hour), minute)
    const end = new Date(start.getTime() + 50 * 60000)

    if (clipboard) {
      // Open pre-filled dialog from clipboard for new time
      const { id: _id, data_hora_inicio: _i, data_hora_fim: _f, status: _s, ...rest } = clipboard
      setSelectedAg({ ...rest })
      setDefaultSlot({ start, end })
      setDialogOpen(true)
    } else {
      setSelectedAg(null)
      setDefaultSlot({ start, end })
      setDialogOpen(true)
    }
  }

  function handleAgEdit(ag: any) {
    setTooltip(null)
    setSelectedAg(ag)
    setDefaultSlot(null)
    setDialogOpen(true)
  }

  function handleNewClick() {
    const now = new Date()
    const start = setMinutes(setHours(now, now.getHours() + 1), 0)
    const end = new Date(start.getTime() + 50 * 60000)
    setSelectedAg(null)
    setDefaultSlot({ start, end })
    setDialogOpen(true)
  }

  function handleSaved(ag: any) {
    setAgendamentos(prev => {
      const idx = prev.findIndex(a => a.id === ag.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = ag; return next }
      return [...prev, ag]
    })
  }

  function handleDeleted(id: string) {
    setAgendamentos(prev => prev.filter(a => a.id !== id))
  }

  function showTooltip(e: React.MouseEvent, ag: any) {
    const rect = e.currentTarget.getBoundingClientRect()
    const left = rect.right + 240 < window.innerWidth ? rect.right + 8 : rect.left - 248
    setTooltip({ ag, top: rect.top, left })
  }

  // --- Context menu actions ---

  async function handleQuickStatus(ag: any, status: string) {
    try {
      const res = await fetch('/api/agendamentos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ag.id, status }),
      })
      const json = await res.json()
      if (res.ok) handleSaved(json)
      else showFeedback(json.error ?? 'Erro ao atualizar status')
    } catch { showFeedback('Erro de conexão') }
  }

  async function handleDeleteDirect(ag: any) {
    try {
      const res = await fetch(`/api/agendamentos?id=${ag.id}`, { method: 'DELETE' })
      if (res.ok) handleDeleted(ag.id)
      else showFeedback('Erro ao excluir agendamento')
    } catch { showFeedback('Erro de conexão') }
  }

  async function handleMarcarReposicao(ag: any) {
    try {
      const res = await fetch('/api/agendamentos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ag.id, tipo_sessao: 'Reposição' }),
      })
      const json = await res.json()
      if (res.ok) { handleSaved(json); showFeedback('Marcado como reposição') }
      else showFeedback(json.error ?? 'Erro ao marcar reposição')
    } catch { showFeedback('Erro de conexão') }
  }

  async function handleReplicar(ag: any) {
    try {
      const ms7d = 7 * 24 * 60 * 60 * 1000
      const novoInicio = new Date(new Date(ag.data_hora_inicio).getTime() + ms7d)
      const novoFim = new Date(new Date(ag.data_hora_fim).getTime() + ms7d)
      const res = await fetch('/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paciente_id: ag.paciente_id,
          professor_id: ag.professor_id,
          aparelho_id: ag.aparelho_id,
          data_hora_inicio: novoInicio.toISOString(),
          data_hora_fim: novoFim.toISOString(),
          tipo_sessao: ag.tipo_sessao,
          status: 'agendado',
        }),
      })
      const json = await res.json()
      if (res.ok) { handleSaved(json); showFeedback('Agendamento replicado para a próxima semana') }
      else showFeedback(json.error ?? 'Erro ao replicar')
    } catch { showFeedback('Erro de conexão') }
  }

  function handleCopiar(ag: any) {
    setClipboard(ag)
    showFeedback('Copiado — clique em um horário vazio para colar')
  }

  async function handleRecortar(ag: any) {
    setClipboard(ag)
    await handleDeleteDirect(ag)
    showFeedback('Recortado — clique em um horário vazio para colar')
  }

  function handleVerCadastro(ag: any) {
    router.push(`/pacientes/${ag.paciente_id}`)
  }

  function handleEvolucao(ag: any) {
    router.push(`/pacientes/${ag.paciente_id}`)
  }

  function handlePagamento() {
    router.push('/financeiro')
  }

  function handleWhatsApp(ag: any) {
    const phone = ag.pacientes?.telefone
    if (phone) {
      const cleaned = phone.replace(/\D/g, '')
      window.open(`https://wa.me/55${cleaned}`, '_blank')
    } else {
      showFeedback('Telefone não cadastrado para este paciente')
    }
  }

  const today = new Date()
  const nowHour = today.getHours()
  const nowMinute = today.getMinutes()

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8"
            onClick={() => setCurrentWeekStart(w => subWeeks(w, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium min-w-[160px] text-center">
            {format(currentWeekStart, "d MMM", { locale: ptBR })} –{' '}
            {format(addDays(currentWeekStart, 4), "d MMM yyyy", { locale: ptBR })}
          </span>
          <Button variant="outline" size="icon" className="h-8 w-8"
            onClick={() => setCurrentWeekStart(w => addWeeks(w, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 text-xs ml-1"
            onClick={() => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>
            Hoje
          </Button>
        </div>

        <div className="flex items-center gap-2 ml-auto flex-wrap">
          {clipboard && (
            <div className="flex items-center gap-1.5 text-xs bg-primary/10 text-primary px-2 py-1 rounded-md border border-primary/20">
              <Clipboard className="w-3 h-3" />
              <span>{clipboard.pacientes?.nome ?? 'Agendamento'} copiado</span>
              <button onClick={() => setClipboard(null)} className="ml-1 opacity-60 hover:opacity-100">×</button>
            </div>
          )}

          <Select value={filterProfessor} onValueChange={setFilterProfessor}>
            <SelectTrigger className="h-8 text-xs w-[150px]"><SelectValue placeholder="Profissional..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos profissionais</SelectItem>
              {professores.map((p: any) => (
                <SelectItem key={p.id} value={p.id}>{p.nome.split(' ')[0]}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterAparelho} onValueChange={setFilterAparelho}>
            <SelectTrigger className="h-8 text-xs w-[140px]"><SelectValue placeholder="Aparelho..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos aparelhos</SelectItem>
              {aparelhos.map((a: any) => (
                <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="h-8 text-xs w-[130px]"><SelectValue placeholder="Status..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Todos status</SelectItem>
              <SelectItem value="agendado">Agendado</SelectItem>
              <SelectItem value="confirmado">Confirmado</SelectItem>
              <SelectItem value="presente">Presente</SelectItem>
              <SelectItem value="falta">Falta</SelectItem>
              <SelectItem value="cancelado">Cancelado</SelectItem>
            </SelectContent>
          </Select>

          <Button size="sm" className="h-8" onClick={handleNewClick}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Novo agendamento
          </Button>
        </div>
      </div>

      {/* List grid */}
      <div className="flex-1 overflow-auto rounded-xl border border-border min-h-0">
        <div className="flex min-w-max">
          {weekDays.map((day, dayIdx) => {
            const isToday = isSameDay(day, today)
            const dayAgs = agendamentosForDay(day)

            return (
              <div key={dayIdx} className="flex-1 min-w-[160px] border-r border-border last:border-r-0 flex flex-col">
                {/* Day header */}
                <div className={cn(
                  'sticky top-0 z-10 border-b border-border bg-card text-center py-2 px-1 shrink-0',
                  isToday && 'bg-primary/10'
                )}>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                    {format(day, 'EEE', { locale: ptBR })}
                  </div>
                  <div className={cn('text-sm font-bold', isToday ? 'text-primary' : 'text-foreground')}>
                    {format(day, 'd/MM')}
                  </div>
                </div>

                {/* Time slot rows */}
                <div>
                  {TIME_SLOTS.map(({ hour, minute }) => {
                    const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
                    const ags = slotAgs(dayAgs, hour, minute)
                    const isCurrentSlot = isToday && hour === nowHour &&
                      minute <= nowMinute && nowMinute < minute + 30

                    if (ags.length > 0) {
                      return ags.map(ag => (
                        <AgendamentoContextMenu
                          key={ag.id}
                          onConcluir={() => handleQuickStatus(ag, 'presente')}
                          onNovo={handleNewClick}
                          onEditar={() => handleAgEdit(ag)}
                          onExcluir={() => handleDeleteDirect(ag)}
                          onConfirmou={() => handleQuickStatus(ag, 'confirmado')}
                          onDesmarcou={() => handleQuickStatus(ag, 'remarcado')}
                          onFaltou={() => handleQuickStatus(ag, 'falta')}
                          onReposicao={() => handleMarcarReposicao(ag)}
                          onVerCadastro={() => handleVerCadastro(ag)}
                          onEvolucao={() => handleEvolucao(ag)}
                          onReplicar={() => handleReplicar(ag)}
                          onCopiar={() => handleCopiar(ag)}
                          onRecortar={() => handleRecortar(ag)}
                          onPagamento={handlePagamento}
                          onWhatsApp={() => handleWhatsApp(ag)}
                        >
                          <div
                            className={cn(
                              'flex items-center gap-1.5 px-2 py-1.5 text-xs cursor-pointer border-b border-border/20 select-none',
                              STATUS_ROW[ag.status] ?? STATUS_ROW.agendado,
                              isCurrentSlot && 'ring-1 ring-inset ring-red-500/50'
                            )}
                            onClick={() => handleAgEdit(ag)}
                            onMouseEnter={e => showTooltip(e, ag)}
                            onMouseLeave={() => setTooltip(null)}
                          >
                            <span className="text-[10px] opacity-70 w-9 shrink-0 font-mono tabular-nums">
                              {timeStr}
                            </span>
                            <span className="font-medium truncate flex-1 leading-tight">
                              {ag.pacientes?.nome ?? '—'}
                            </span>
                            {ag.status === 'falta' && <AlertTriangle className="w-3 h-3 text-orange-400 shrink-0" />}
                            {ag.status === 'remarcado' && <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />}
                          </div>
                        </AgendamentoContextMenu>
                      ))
                    }

                    return (
                      <div
                        key={timeStr}
                        className={cn(
                          'flex items-center gap-1.5 px-2 py-1.5 text-xs border-b border-border/20 cursor-pointer hover:bg-muted/10 transition-colors',
                          isCurrentSlot && 'bg-red-500/5',
                          clipboard && 'hover:bg-primary/10'
                        )}
                        onClick={() => handleSlotClick(day, hour, minute)}
                      >
                        <span className={cn(
                          'text-[10px] w-9 shrink-0 font-mono tabular-nums',
                          isCurrentSlot ? 'text-red-400 font-semibold' : 'text-muted-foreground/40'
                        )}>
                          {timeStr}
                        </span>
                        {isCurrentSlot && (
                          <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
                        )}
                        {clipboard && (
                          <span className="text-primary/40 text-[10px]">colar</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Floating tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 bg-popover border border-border rounded-lg shadow-2xl p-3 w-56 pointer-events-none"
          style={{ top: tooltip.top, left: tooltip.left }}
        >
          <p className="font-bold text-sm mb-2 leading-tight">{tooltip.ag.pacientes?.nome ?? '—'}</p>
          <div className="space-y-1.5 text-xs">
            <Row label="Data/Hora"
              value={format(parseISO(tooltip.ag.data_hora_inicio), "dd/MM 'às' HH:mm", { locale: ptBR })} />
            {tooltip.ag.tipo_sessao && (
              <Row label="Procedimento" value={tooltip.ag.tipo_sessao} />
            )}
            {tooltip.ag.usuarios?.nome && (
              <Row label="Profissional" value={tooltip.ag.usuarios.nome} />
            )}
            {tooltip.ag.aparelhos?.nome && (
              <Row label="Aparelho" value={tooltip.ag.aparelhos.nome} />
            )}
            <Row label="Status" value={tooltip.ag.status} />
          </div>
        </div>
      )}

      {/* Feedback toast */}
      {feedback && (
        <div className="fixed bottom-4 right-4 z-50 bg-popover border border-border rounded-lg px-4 py-2.5 text-sm shadow-lg animate-in fade-in slide-in-from-bottom-2">
          {feedback}
        </div>
      )}

      <AgendamentoDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setSelectedAg(null); setDefaultSlot(null) }}
        agendamento={selectedAg}
        defaultStart={defaultSlot?.start}
        defaultEnd={defaultSlot?.end}
        pacientes={pacientes}
        professores={professores}
        aparelhos={aparelhos}
        onSaved={ag => { handleSaved(ag); setClipboard(null) }}
        onDeleted={handleDeleted}
      />
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-foreground font-medium text-right truncate">{value}</span>
    </div>
  )
}
