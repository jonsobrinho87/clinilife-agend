import { Users, UserCheck, Clock, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface PacientesStatsProps {
  total: number
  ativos: number
  aguardando: number
  faltas: number
}

export function PacientesStats({ total, ativos, aguardando, faltas }: PacientesStatsProps) {
  const stats = [
    { label: 'Total Pacientes', value: total, icon: Users, delta: '+5% este mês', positive: true },
    { label: 'Ativos Agora', value: ativos, icon: UserCheck, delta: null, positive: true },
    { label: 'Aguardando Avaliação', value: aguardando, icon: Clock, delta: null, positive: false },
    { label: 'Faltas Semanal', value: faltas, icon: AlertTriangle, delta: null, positive: false },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(s => (
        <Card key={s.label}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0">
              <s.icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              {s.delta && (
                <p className="text-[10px] text-emerald-400 font-medium">{s.delta}</p>
              )}
              <p className="text-2xl font-bold leading-none">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
