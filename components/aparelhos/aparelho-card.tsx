'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Wrench, Calendar, Lock, CheckCircle, AlertTriangle, CalendarX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { BloqueioDialog } from './bloqueio-dialog'
import { cn, getInitials } from '@/lib/utils'

export type AparelhoStatus = 'disponivel' | 'ocupado' | 'manutencao' | 'inativo'

const STATUS_CONFIG: Record<AparelhoStatus, {
  label: string
  badge: string
  border: string
  bg: string
}> = {
  disponivel: {
    label: 'DISPONÍVEL',
    badge: 'bg-emerald-500 text-white',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/5',
  },
  ocupado: {
    label: 'OCUPADO',
    badge: 'bg-red-500 text-white',
    border: 'border-red-500/30',
    bg: 'bg-red-500/5',
  },
  manutencao: {
    label: 'MANUTENÇÃO',
    badge: 'bg-amber-500 text-black',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/5',
  },
  inativo: {
    label: 'INATIVO',
    badge: 'bg-zinc-500 text-white',
    border: 'border-zinc-500/30',
    bg: 'bg-zinc-500/5',
  },
}

const TIPO_LABEL: Record<string, string> = {
  reformer: 'Reformer',
  barrel: 'Barrel',
  chair: 'Chair',
  cadillac: 'Cadillac',
  columpio: 'Colúmpio',
  outro: 'Aparelho',
}

interface AparelhoCardProps {
  aparelho: any
  status: AparelhoStatus
  agendamentoAtivo?: any
  proximoAgendamento?: any
  onToggleManutencao: (id: string, v: boolean) => Promise<void>
  onToggleAtivo: (id: string, v: boolean) => Promise<void>
  perfil: string
}

export function AparelhoCard({
  aparelho, status, agendamentoAtivo, proximoAgendamento,
  onToggleManutencao, onToggleAtivo, perfil,
}: AparelhoCardProps) {
  const [loading, setLoading] = useState(false)
  const [showBloqueio, setShowBloqueio] = useState(false)
  const cfg = STATUS_CONFIG[status]
  const paciente = agendamentoAtivo?.pacientes
  const professor = agendamentoAtivo?.usuarios
  const isAdmin = perfil === 'administrador'

  async function handleAction() {
    setLoading(true)
    if (status === 'manutencao') {
      await onToggleManutencao(aparelho.id, false)
    } else if (status === 'inativo') {
      await onToggleAtivo(aparelho.id, true)
    }
    setLoading(false)
  }

  async function iniciarManutencao() {
    setLoading(true)
    await onToggleManutencao(aparelho.id, true)
    setLoading(false)
  }

  async function desativar() {
    setLoading(true)
    await onToggleAtivo(aparelho.id, false)
    setLoading(false)
  }

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-xl border overflow-hidden transition-all',
        cfg.border, cfg.bg
      )}
    >
      {/* Status badge */}
      <div className="absolute top-3 right-3 z-10">
        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', cfg.badge)}>
          {cfg.label}
        </span>
      </div>

      {/* Thumbnail / illustration */}
      <div className="h-28 bg-gradient-to-br from-muted/60 to-muted/20 flex items-center justify-center relative">
        <div className="text-4xl opacity-20 select-none">
          {aparelho.tipo === 'reformer' && '🏋️'}
          {aparelho.tipo === 'barrel' && '🥁'}
          {aparelho.tipo === 'chair' && '🪑'}
          {aparelho.tipo === 'cadillac' && '🛏️'}
          {aparelho.tipo === 'columpio' && '🤸'}
          {aparelho.tipo === 'outro' && '⚙️'}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h3 className="font-bold text-sm leading-tight">{aparelho.nome}</h3>
          <p className="text-[10px] text-muted-foreground">
            ID: {aparelho.tipo.toUpperCase().slice(0, 3)}-{aparelho.id.slice(-3).toUpperCase()} · {TIPO_LABEL[aparelho.tipo]}
          </p>
        </div>

        {/* Occupied: show patient */}
        {status === 'ocupado' && paciente && (
          <div className="flex items-center gap-2 bg-background/50 rounded-lg px-2.5 py-2">
            <Avatar className="w-7 h-7 shrink-0">
              <AvatarImage src={paciente.foto_url} />
              <AvatarFallback className="text-[10px]">{getInitials(paciente.nome)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{paciente.nome}</p>
              {professor && <p className="text-[10px] text-muted-foreground">{professor.nome}</p>}
            </div>
          </div>
        )}

        {/* Available: show next appointment */}
        {status === 'disponivel' && proximoAgendamento && (
          <p className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Próx: {new Date(proximoAgendamento.data_hora_inicio).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
          </p>
        )}

        {status === 'disponivel' && !proximoAgendamento && (
          <p className="text-[10px] text-muted-foreground">Sem agendamentos agora</p>
        )}

        {/* Manutenção: show who/when */}
        {status === 'manutencao' && (
          <div className="flex items-center gap-1.5 text-amber-400">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <p className="text-[10px]">Previsto: Hoje, 11:00</p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto">
          {status === 'disponivel' && (
            <Button size="sm" className="w-full h-7 text-xs" asChild>
              <Link href={`/agenda?aparelho=${aparelho.id}&novo=1`}>
                Agendar
              </Link>
            </Button>
          )}

          {status === 'ocupado' && (
            <Button size="sm" variant="outline" className="w-full h-7 text-xs" asChild>
              <Link href={agendamentoAtivo ? `/evolucao/${agendamentoAtivo.id}` : '#'}>
                Registrar Evolução
              </Link>
            </Button>
          )}

          {status === 'manutencao' && isAdmin && (
            <Button
              size="sm"
              className="w-full h-7 text-xs bg-amber-500 hover:bg-amber-600 text-black"
              onClick={handleAction}
              disabled={loading}
            >
              <CheckCircle className="w-3 h-3 mr-1.5" />
              Concluir Manutenção
            </Button>
          )}

          {status === 'inativo' && (
            <Button size="sm" variant="outline" className="w-full h-7 text-xs" disabled>
              <Lock className="w-3 h-3 mr-1.5" />
              Ações Bloqueadas
            </Button>
          )}
        </div>
      </div>

      {/* Admin context menu */}
      {isAdmin && (
        <div className="px-4 pb-3 flex gap-1.5">
          {status !== 'manutencao' && status !== 'inativo' && (
            <button
              onClick={iniciarManutencao}
              disabled={loading}
              className="flex-1 text-[10px] text-muted-foreground hover:text-amber-400 transition-colors flex items-center justify-center gap-1 py-1"
            >
              <Wrench className="w-3 h-3" />
              Manutenção
            </button>
          )}
          {status !== 'inativo' && (
            <button
              onClick={desativar}
              disabled={loading}
              className="flex-1 text-[10px] text-muted-foreground hover:text-destructive transition-colors flex items-center justify-center gap-1 py-1"
            >
              <Lock className="w-3 h-3" />
              Desativar
            </button>
          )}
          {status === 'inativo' && (
            <button
              onClick={handleAction}
              disabled={loading}
              className="w-full text-[10px] text-emerald-400 hover:text-emerald-300 transition-colors flex items-center justify-center gap-1 py-1"
            >
              <CheckCircle className="w-3 h-3" />
              Reativar
            </button>
          )}
          {status !== 'inativo' && (
            <button
              onClick={() => setShowBloqueio(true)}
              disabled={loading}
              className="flex-1 text-[10px] text-muted-foreground hover:text-blue-400 transition-colors flex items-center justify-center gap-1 py-1"
            >
              <CalendarX className="w-3 h-3" />
              Bloquear
            </button>
          )}
        </div>
      )}

      <BloqueioDialog
        open={showBloqueio}
        onClose={() => setShowBloqueio(false)}
        aparelhoId={aparelho.id}
        clinicaId={aparelho.clinica_id}
        aparelhoNome={aparelho.nome}
      />
    </div>
  )
}
