import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatTime, getInitials } from '@/lib/utils'

const STATUS_LABELS: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'outline' }> = {
  confirmado: { label: 'CONFIRMADO', variant: 'success' },
  agendado: { label: 'PENDENTE', variant: 'warning' },
  presente: { label: 'PRESENTE', variant: 'success' },
  falta: { label: 'FALTA', variant: 'destructive' },
  cancelado: { label: 'CANCELADO', variant: 'destructive' },
  remarcado: { label: 'REMARCADO', variant: 'outline' },
}

interface AgendaHojeProps {
  agendamentos: any[]
}

export function AgendaHoje({ agendamentos }: AgendaHojeProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Agenda de Hoje</CardTitle>
          <Link href="/agenda" className="text-xs text-primary hover:text-primary/80 transition-colors">
            Ver todos
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {agendamentos.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhum agendamento hoje
          </p>
        ) : (
          agendamentos.slice(0, 5).map(a => {
            const paciente = (a as any).pacientes
            const aparelho = (a as any).aparelhos
            const statusInfo = STATUS_LABELS[a.status] ?? { label: a.status, variant: 'outline' as const }

            return (
              <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                <div className="text-xs text-muted-foreground w-12 shrink-0 pt-0.5">
                  {formatTime(a.data_hora_inicio)}
                </div>
                <Avatar className="w-8 h-8 shrink-0">
                  <AvatarImage src={paciente?.foto_url} />
                  <AvatarFallback className="text-[10px]">
                    {paciente ? getInitials(paciente.nome) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{paciente?.nome}</p>
                  {aparelho && (
                    <p className="text-xs text-muted-foreground truncate">{aparelho.nome}</p>
                  )}
                </div>
                <Badge variant={statusInfo.variant} className="text-[10px] shrink-0">
                  {statusInfo.label}
                </Badge>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
