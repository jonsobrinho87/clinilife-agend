import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

interface ProntuarioTimelineProps {
  evolucoes: any[]
  pacienteId: string
  clinicaId: string
}

const INTENSIDADE_CONFIG: Record<string, { label: string; color: string }> = {
  leve: { label: 'Intensidade Leve', color: 'text-emerald-400' },
  moderada: { label: 'Intensidade Moderada', color: 'text-amber-400' },
  intensa: { label: 'Intensidade Alta', color: 'text-destructive' },
}

export function ProntuarioTimeline({ evolucoes, pacienteId, clinicaId }: ProntuarioTimelineProps) {
  if (evolucoes.length === 0) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-sm text-muted-foreground">Nenhuma evolução registrada ainda</p>
        <Button size="sm" asChild>
          <Link href={`/evolucao/nova?paciente=${pacienteId}`}>
            <Plus className="w-4 h-4 mr-2" />
            Registrar Evolução
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {evolucoes.map(ev => {
        const data = new Date(ev.data_sessao)
        const dia = data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).toUpperCase()
        const intensidade = INTENSIDADE_CONFIG[ev.intensidade_exercicio ?? '']
        const professor = (ev as any).usuarios

        return (
          <div key={ev.id} className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <p className="text-xs font-bold text-primary">{dia.split(' ')[0]}</p>
                  <p className="text-[10px] text-muted-foreground">{dia.split(' ')[1]}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Sessão de Pilates Clínico</p>
                  {professor && <p className="text-xs text-muted-foreground">Prof. {professor.nome}</p>}
                </div>
              </div>
              {intensidade && (
                <Badge variant="outline" className={`text-[10px] border-current ${intensidade.color}`}>
                  {intensidade.label}
                </Badge>
              )}
            </div>

            {/* Content */}
            <div className="px-4 py-3 space-y-3">
              {ev.observacoes && (
                <p className="text-sm text-muted-foreground leading-relaxed">{ev.observacoes}</p>
              )}

              {ev.exercicios_realizados && ev.exercicios_realizados.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {ev.exercicios_realizados.map((ex: string) => (
                    <span
                      key={ex}
                      className="text-[10px] font-medium px-2 py-1 rounded-md bg-muted text-muted-foreground"
                    >
                      #{ex}
                    </span>
                  ))}
                </div>
              )}

              {ev.ia_resumo && (
                <div className="bg-muted/40 rounded-lg px-3 py-2">
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Resumo IA</p>
                  <p className="text-xs text-muted-foreground">{ev.ia_resumo}</p>
                </div>
              )}

              {/* Dor */}
              {(ev.intensidade_dor_antes != null || ev.intensidade_dor_depois != null) && (
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {ev.intensidade_dor_antes != null && (
                    <span>Dor antes: <strong>{ev.intensidade_dor_antes}/10</strong></span>
                  )}
                  {ev.intensidade_dor_depois != null && (
                    <span>Dor depois: <strong>{ev.intensidade_dor_depois}/10</strong></span>
                  )}
                  {ev.dor_melhorou === true && <span className="text-emerald-400">✓ Melhorou</span>}
                  {ev.dor_melhorou === false && <span className="text-destructive">↓ Não melhorou</span>}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
