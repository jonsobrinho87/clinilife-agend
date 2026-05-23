import { Activity, Wrench, CheckCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface AparelhoStatsProps {
  totalAtivos: number
  emManutencao: number
  ocupados: number
  ocupacaoPercent: number
}

export function AparelhoStats({ totalAtivos, emManutencao, ocupados, ocupacaoPercent }: AparelhoStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <p className="text-xs text-emerald-400 font-medium">+5% vs ontem</p>
          </div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Ocupação Atual</p>
          <p className="text-3xl font-bold mt-1">{ocupacaoPercent}%</p>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${ocupacaoPercent}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">{ocupados} de {totalAtivos} aparelhos em uso</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-secondary" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Próxima Limpeza</p>
          <p className="text-3xl font-bold mt-1">11:30</p>
          <p className="text-[10px] text-emerald-400 mt-1">Equipe de apoio em prontidão</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Wrench className="w-4 h-4 text-amber-400" />
            </div>
            {emManutencao > 0 && (
              <p className="text-xs text-amber-400 font-medium">Atenção necessária</p>
            )}
          </div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Status Manutenção</p>
          <p className="text-3xl font-bold mt-1">{emManutencao.toString().padStart(2, '0')}</p>
          <p className="text-[10px] text-muted-foreground mt-1">
            {emManutencao === 0
              ? 'Todos os aparelhos operacionais'
              : `${emManutencao} aparelho${emManutencao > 1 ? 's' : ''} em reparo`}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
