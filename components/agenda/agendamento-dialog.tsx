'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { CheckCircle, XCircle, AlertTriangle, UserX } from 'lucide-react'

const schema = z.object({
  paciente_id: z.string().min(1, 'Selecione o paciente'),
  professor_id: z.string().optional(),
  aparelho_id: z.string().optional(),
  data_hora_inicio: z.string().min(1, 'Início obrigatório'),
  data_hora_fim: z.string().min(1, 'Fim obrigatório'),
  tipo_sessao: z.string().optional(),
  observacoes: z.string().optional(),
  status: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface AgendamentoDialogProps {
  open: boolean
  onClose: () => void
  agendamento?: any
  defaultStart?: Date
  defaultEnd?: Date
  pacientes: any[]
  professores: any[]
  aparelhos: any[]
  onSaved: (ag: any) => void
  onDeleted?: (id: string) => void
}

const STATUS_OPTIONS = [
  { value: 'agendado', label: 'Agendado' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'presente', label: 'Presente' },
  { value: 'falta', label: 'Falta' },
  { value: 'cancelado', label: 'Cancelado' },
  { value: 'remarcado', label: 'Remarcado' },
]

const TIPO_SESSAO = [
  'Avaliação', 'Pilates solo', 'Pilates aparelhos', 'Fisioterapia', 'RPG', 'Alongamento', 'Fortalecimento',
]

const START_HOURS = Array.from({ length: 13 }, (_, i) => String(i + 7).padStart(2, '0'))
const END_HOURS = Array.from({ length: 15 }, (_, i) => String(i + 7).padStart(2, '0'))
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'))

function dateToParts(d: Date): { date: string; hour: string; minute: string } {
  const yr = d.getFullYear()
  const mo = String(d.getMonth() + 1).padStart(2, '0')
  const dy = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const snapped = Math.round(d.getMinutes() / 5) * 5
  const minute = String(snapped >= 60 ? 55 : snapped).padStart(2, '0')
  return { date: `${yr}-${mo}-${dy}`, hour, minute }
}

function shiftMinutes(date: string, hour: string, minute: string, delta: number) {
  const d = new Date(`${date}T${hour}:${minute}:00`)
  d.setMinutes(d.getMinutes() + delta)
  return dateToParts(d)
}

export function AgendamentoDialog({
  open, onClose, agendamento, defaultStart, defaultEnd,
  pacientes, professores, aparelhos, onSaved, onDeleted,
}: AgendamentoDialogProps) {
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const isEdit = !!agendamento?.id

  const [startDate, setStartDate] = useState('')
  const [startHour, setStartHour] = useState('08')
  const [startMinute, setStartMinute] = useState('00')
  const [endDate, setEndDate] = useState('')
  const [endHour, setEndHour] = useState('08')
  const [endMinute, setEndMinute] = useState('50')

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { status: 'agendado', data_hora_inicio: '', data_hora_fim: '' },
  })

  const watchedTipoSessao = watch('tipo_sessao')
  const watchedStatus = watch('status')

  useEffect(() => {
    if (agendamento) {
      const sp = dateToParts(new Date(agendamento.data_hora_inicio))
      const ep = dateToParts(new Date(agendamento.data_hora_fim))
      setStartDate(sp.date); setStartHour(sp.hour); setStartMinute(sp.minute)
      setEndDate(ep.date); setEndHour(ep.hour); setEndMinute(ep.minute)
      reset({
        paciente_id: agendamento.paciente_id ?? '',
        professor_id: agendamento.professor_id ?? '',
        aparelho_id: agendamento.aparelho_id ?? '',
        data_hora_inicio: `${sp.date}T${sp.hour}:${sp.minute}`,
        data_hora_fim: `${ep.date}T${ep.hour}:${ep.minute}`,
        tipo_sessao: agendamento.tipo_sessao ?? '',
        observacoes: agendamento.observacoes ?? '',
        status: agendamento.status ?? 'agendado',
      })
    } else if (defaultStart && defaultEnd) {
      const sp = dateToParts(defaultStart)
      const ep = dateToParts(defaultEnd)
      setStartDate(sp.date); setStartHour(sp.hour); setStartMinute(sp.minute)
      setEndDate(ep.date); setEndHour(ep.hour); setEndMinute(ep.minute)
      reset({
        status: 'agendado',
        data_hora_inicio: `${sp.date}T${sp.hour}:${sp.minute}`,
        data_hora_fim: `${ep.date}T${ep.hour}:${ep.minute}`,
        paciente_id: '', professor_id: '', aparelho_id: '', tipo_sessao: '', observacoes: '',
      })
    }
  }, [agendamento, defaultStart, defaultEnd, reset])

  function getDuracao(tipo?: string) {
    return tipo === 'Avaliação' ? 30 : 50
  }

  function autoFillEnd(date: string, hour: string, minute: string, tipo?: string) {
    if (!date) return
    const ep = shiftMinutes(date, hour, minute, getDuracao(tipo))
    setEndDate(ep.date); setEndHour(ep.hour); setEndMinute(ep.minute)
    setValue('data_hora_fim', `${ep.date}T${ep.hour}:${ep.minute}`)
  }

  function handleStartDateChange(val: string) {
    setStartDate(val)
    setValue('data_hora_inicio', `${val}T${startHour}:${startMinute}`)
    autoFillEnd(val, startHour, startMinute, watchedTipoSessao)
  }

  function handleStartHourChange(val: string) {
    setStartHour(val)
    setValue('data_hora_inicio', `${startDate}T${val}:${startMinute}`)
    autoFillEnd(startDate, val, startMinute, watchedTipoSessao)
  }

  function handleStartMinuteChange(val: string) {
    setStartMinute(val)
    setValue('data_hora_inicio', `${startDate}T${startHour}:${val}`)
    autoFillEnd(startDate, startHour, val, watchedTipoSessao)
  }

  function handleEndDateChange(val: string) {
    setEndDate(val)
    setValue('data_hora_fim', `${val}T${endHour}:${endMinute}`)
  }

  function handleEndHourChange(val: string) {
    setEndHour(val)
    setValue('data_hora_fim', `${endDate}T${val}:${endMinute}`)
  }

  function handleEndMinuteChange(val: string) {
    setEndMinute(val)
    setValue('data_hora_fim', `${endDate}T${endHour}:${val}`)
  }

  function handleTipoSessaoChange(val: string) {
    setValue('tipo_sessao', val)
    if (startDate) autoFillEnd(startDate, startHour, startMinute, val)
  }

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...data,
        data_hora_inicio: new Date(data.data_hora_inicio).toISOString(),
        data_hora_fim: new Date(data.data_hora_fim).toISOString(),
        aparelho_id: data.aparelho_id || null,
        professor_id: data.professor_id || null,
      }
      const method = isEdit ? 'PATCH' : 'POST'
      const body = isEdit ? { id: agendamento.id, ...payload } : payload
      const res = await fetch('/api/agendamentos', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao salvar')
      onSaved(json)
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!agendamento || !onDeleted) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/agendamentos?id=${agendamento.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao cancelar')
      onDeleted(agendamento.id)
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setDeleting(false)
    }
  }

  async function quickStatus(s: string) {
    if (!agendamento) return
    setSaving(true)
    try {
      const res = await fetch('/api/agendamentos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: agendamento.id, status: s }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      onSaved(json)
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose() }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar Agendamento' : 'Novo Agendamento'}</DialogTitle>
        </DialogHeader>

        {isEdit && (
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => quickStatus('confirmado')}
              disabled={saving}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
            >
              <CheckCircle className="w-3 h-3" /> Confirmar
            </button>
            <button
              onClick={() => quickStatus('presente')}
              disabled={saving}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-teal-500/10 text-teal-400 hover:bg-teal-500/20 transition-colors"
            >
              <CheckCircle className="w-3 h-3" /> Presente
            </button>
            <button
              onClick={() => quickStatus('falta')}
              disabled={saving}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
            >
              <UserX className="w-3 h-3" /> Falta
            </button>
            <button
              onClick={() => quickStatus('remarcado')}
              disabled={saving}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
            >
              <AlertTriangle className="w-3 h-3" /> Remarcar
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors ml-auto"
            >
              <XCircle className="w-3 h-3" /> Cancelar
            </button>
          </div>
        )}

        {isEdit && <Separator />}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Hidden inputs so RHF validates these fields */}
          <input type="hidden" {...register('data_hora_inicio')} />
          <input type="hidden" {...register('data_hora_fim')} />

          <div className="space-y-1.5">
            <Label>Paciente <span className="text-destructive">*</span></Label>
            <Select onValueChange={v => setValue('paciente_id', v)} defaultValue={agendamento?.paciente_id ?? ''}>
              <SelectTrigger>
                <SelectValue placeholder="Selecionar paciente..." />
              </SelectTrigger>
              <SelectContent>
                {pacientes.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.paciente_id && <p className="text-xs text-destructive">{errors.paciente_id.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Profissional</Label>
            <Select onValueChange={v => setValue('professor_id', v === '__none__' ? '' : v)} defaultValue={agendamento?.professor_id ?? '__none__'}>
              <SelectTrigger>
                <SelectValue placeholder="Selecionar profissional..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Sem profissional</SelectItem>
                {professores.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Aparelho (opcional)</Label>
            <Select onValueChange={v => setValue('aparelho_id', v === '__none__' ? '' : v)} defaultValue={agendamento?.aparelho_id ?? '__none__'}>
              <SelectTrigger>
                <SelectValue placeholder="Sem aparelho" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Sem aparelho</SelectItem>
                {aparelhos.map((a: any) => (
                  <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Início */}
          <div className="space-y-1.5">
            <Label>Início <span className="text-destructive">*</span></Label>
            <div className="grid grid-cols-[1fr_5rem_5rem] gap-2">
              <Input
                type="date"
                value={startDate}
                onChange={e => handleStartDateChange(e.target.value)}
              />
              <Select value={startHour} onValueChange={handleStartHourChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {START_HOURS.map(h => (
                    <SelectItem key={h} value={h}>{h}h</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={startMinute} onValueChange={handleStartMinuteChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errors.data_hora_inicio && <p className="text-xs text-destructive">{errors.data_hora_inicio.message}</p>}
          </div>

          {/* Fim */}
          <div className="space-y-1.5">
            <Label>Fim <span className="text-destructive">*</span></Label>
            <div className="grid grid-cols-[1fr_5rem_5rem] gap-2">
              <Input
                type="date"
                value={endDate}
                onChange={e => handleEndDateChange(e.target.value)}
              />
              <Select value={endHour} onValueChange={handleEndHourChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {END_HOURS.map(h => (
                    <SelectItem key={h} value={h}>{h}h</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={endMinute} onValueChange={handleEndMinuteChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MINUTES.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {errors.data_hora_fim && <p className="text-xs text-destructive">{errors.data_hora_fim.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Tipo de sessão</Label>
            <Select onValueChange={handleTipoSessaoChange} defaultValue={agendamento?.tipo_sessao ?? ''}>
              <SelectTrigger>
                <SelectValue placeholder="Selecionar tipo..." />
              </SelectTrigger>
              <SelectContent>
                {TIPO_SESSAO.map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEdit && (
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select onValueChange={v => setValue('status', v)} defaultValue={watchedStatus ?? 'agendado'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea rows={2} placeholder="Anotações sobre a sessão..." {...register('observacoes')} />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Criar agendamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
