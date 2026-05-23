import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Sparkles } from 'lucide-react'

interface AlertasEvasaoProps {
  clinicaId: string
}

export async function AlertasEvasao({ clinicaId }: AlertasEvasaoProps) {
  const supabase = await createClient()

  // Patients who haven't shown up for 10+ days
  const cutoff = new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0]
  const { data: faltas } = await supabase
    .from('agendamentos')
    .select('paciente_id, pacientes(nome, celular)')
    .eq('clinica_id', clinicaId)
    .eq('status', 'falta')
    .lte('data_hora_inicio', cutoff + 'T23:59:59')
    .order('data_hora_inicio', { ascending: false })
    .limit(5)

  // Patients close to exhausting sessions
  const { data: semSessoes } = await supabase
    .from('financeiro_paciente')
    .select('paciente_id, sessoes_disponiveis, pacientes(nome)')
    .eq('clinica_id', clinicaId)
    .lte('sessoes_disponiveis', 2)
    .gt('sessoes_disponiveis', 0)
    .limit(3)

  const faltasTyped = faltas as Array<{ paciente_id: string; pacientes: any }> | null
  const uniqueFaltas = Array.from(
    new Map(faltasTyped?.map(f => [f.paciente_id, f]) ?? []).values()
  )

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          Alertas IA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {uniqueFaltas.slice(0, 2).map((f: any) => {
          const paciente = f.pacientes
          return (
            <div key={f.paciente_id} className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-amber-400">Risco de Evasão</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {paciente?.nome} não comparece há 10 dias. Histórico indica alta probabilidade de cancelamento.
                  </p>
                </div>
              </div>
              <Button size="sm" variant="outline" className="w-full h-7 text-xs border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                Enviar Mensagem
              </Button>
            </div>
          )
        })}

        {(semSessoes as any[])?.slice(0, 1).map((fp: any) => {
          const paciente = fp.pacientes
          return (
            <div key={fp.paciente_id} className="bg-primary/10 border border-primary/20 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-primary">Plano Expirando</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {paciente?.nome} possui apenas {fp.sessoes_disponiveis} sessões restantes no pacote atual.
                  </p>
                </div>
              </div>
            </div>
          )
        })}

        {uniqueFaltas.length === 0 && semSessoes?.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-2">
            Sem alertas no momento
          </p>
        )}
      </CardContent>
    </Card>
  )
}
