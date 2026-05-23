'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AparelhoCard } from './aparelho-card'
import { NovoAparelhoDialog } from './novo-aparelho-dialog'
import { NovaSalaDialog } from './nova-sala-dialog'
import { createClient } from '@/lib/supabase/client'

interface MapaSalasProps {
  salas: any[]
  aparelhos: any[]
  agendamentosAtivos: any[]
  bloqueios: any[]
  proximos: any[]
  clinicaId: string
  perfil: string
}

function buildAparelhoStatus(
  aparelho: any,
  agendamentosAtivos: any[],
  bloqueios: any[]
): 'disponivel' | 'ocupado' | 'manutencao' | 'inativo' {
  if (!aparelho.ativo) return 'inativo'
  if (aparelho.em_manutencao) return 'manutencao'
  const ocupado = agendamentosAtivos.some(a => a.aparelho_id === aparelho.id)
  if (ocupado) return 'ocupado'
  const bloqueado = bloqueios.some(b => b.aparelho_id === aparelho.id)
  if (bloqueado) return 'manutencao'
  return 'disponivel'
}

export function MapaSalas({
  salas, aparelhos, agendamentosAtivos, bloqueios, proximos, clinicaId, perfil,
}: MapaSalasProps) {
  const [salaSelecionada, setSalaSelecionada] = useState<string>(salas[0]?.id ?? '')
  const [localAparelhos, setLocalAparelhos] = useState(aparelhos)
  const [localAgendamentos, setLocalAgendamentos] = useState(agendamentosAtivos)
  const [showNovoAparelho, setShowNovoAparelho] = useState(false)
  const [showNovaSala, setShowNovaSala] = useState(false)

  // Realtime: escuta mudanças em agendamentos e aparelhos
  useEffect(() => {
    const supabase = createClient()

    const aparelhosChannel = supabase
      .channel('aparelhos-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'aparelhos',
        filter: `clinica_id=eq.${clinicaId}`,
      }, payload => {
        if (payload.eventType === 'UPDATE') {
          setLocalAparelhos(prev =>
            prev.map(a => a.id === (payload.new as any).id ? { ...a, ...(payload.new as any) } : a)
          )
        }
        if (payload.eventType === 'INSERT') {
          setLocalAparelhos(prev => [...prev, payload.new as any])
        }
        if (payload.eventType === 'DELETE') {
          setLocalAparelhos(prev => prev.filter(a => a.id !== (payload.old as any).id))
        }
      })
      .subscribe()

    const agendChannel = supabase
      .channel('agendamentos-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'agendamentos',
        filter: `clinica_id=eq.${clinicaId}`,
      }, () => {
        // Refetch active appointments on any change
        const now = new Date().toISOString()
        supabase
          .from('agendamentos')
          .select('*, pacientes(nome, foto_url), usuarios!professor_id(nome)')
          .eq('clinica_id', clinicaId)
          .in('status', ['presente', 'confirmado'])
          .lte('data_hora_inicio', now)
          .gte('data_hora_fim', now)
          .then(({ data }) => {
            if (data) setLocalAgendamentos(data as any[])
          })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(aparelhosChannel)
      supabase.removeChannel(agendChannel)
    }
  }, [clinicaId])

  const aparelhosDaSala = localAparelhos.filter(a => a.sala_id === salaSelecionada)

  async function toggleManutencao(aparelhoId: string, emManutencao: boolean) {
    const supabase = createClient() as any
    await supabase.from('aparelhos')
      .update({ em_manutencao: emManutencao })
      .eq('id', aparelhoId)
  }

  async function toggleAtivo(aparelhoId: string, ativo: boolean) {
    const supabase = createClient() as any
    await supabase.from('aparelhos')
      .update({ ativo })
      .eq('id', aparelhoId)
  }

  function onAparelhoAdded(novoAparelho: any) {
    setLocalAparelhos(prev => [...prev, novoAparelho])
    setShowNovoAparelho(false)
  }

  function onSalaAdded(novaSala: any) {
    setShowNovaSala(false)
    setSalaSelecionada(novaSala.id)
  }

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-5 text-xs text-muted-foreground">
        {[
          { cor: 'bg-emerald-500', label: 'Disponível' },
          { cor: 'bg-red-500', label: 'Ocupado' },
          { cor: 'bg-amber-500', label: 'Manutenção' },
          { cor: 'bg-zinc-500', label: 'Inativo' },
        ].map(l => (
          <span key={l.label} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${l.cor}`} />
            {l.label}
          </span>
        ))}
      </div>

      {/* Sala tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {salas.map(s => (
          <button
            key={s.id}
            onClick={() => setSalaSelecionada(s.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
              salaSelecionada === s.id
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
            }`}
          >
            {s.nome}
          </button>
        ))}
        {perfil === 'administrador' && (
          <button
            onClick={() => setShowNovaSala(true)}
            className="px-4 py-2 rounded-full text-sm font-medium border border-dashed border-border text-muted-foreground hover:border-primary/40 transition-colors"
          >
            + Nova Sala
          </button>
        )}
      </div>

      {/* Equipment grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {aparelhosDaSala.map(aparelho => {
          const status = buildAparelhoStatus(aparelho, localAgendamentos, bloqueios)
          const agendamentoAtivo = localAgendamentos.find(a => a.aparelho_id === aparelho.id)
          const proximoAgendamento = proximos.find(p => p.aparelho_id === aparelho.id)

          return (
            <AparelhoCard
              key={aparelho.id}
              aparelho={aparelho}
              status={status}
              agendamentoAtivo={agendamentoAtivo}
              proximoAgendamento={proximoAgendamento}
              onToggleManutencao={toggleManutencao}
              onToggleAtivo={toggleAtivo}
              perfil={perfil}
            />
          )
        })}

        {/* Add equipment card */}
        {perfil === 'administrador' && (
          <button
            onClick={() => setShowNovoAparelho(true)}
            className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors min-h-[200px]"
          >
            <Plus className="w-8 h-8" />
            <span className="text-sm font-medium">Adicionar Aparelho</span>
            <span className="text-xs opacity-60">
              {salas.find(s => s.id === salaSelecionada)?.nome ?? 'Sala'}
            </span>
          </button>
        )}

        {aparelhosDaSala.length === 0 && perfil !== 'administrador' && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <p className="text-sm">Nenhum aparelho cadastrado nesta sala</p>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <NovoAparelhoDialog
        open={showNovoAparelho}
        onClose={() => setShowNovoAparelho(false)}
        onCreated={onAparelhoAdded}
        clinicaId={clinicaId}
        salaId={salaSelecionada}
        salaNome={salas.find(s => s.id === salaSelecionada)?.nome ?? ''}
      />
      <NovaSalaDialog
        open={showNovaSala}
        onClose={() => setShowNovaSala(false)}
        onCreated={onSalaAdded}
        clinicaId={clinicaId}
      />
    </div>
  )
}
