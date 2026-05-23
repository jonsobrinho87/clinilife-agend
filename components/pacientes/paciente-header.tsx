import Link from 'next/link'
import { Pencil, Paperclip, Sparkles } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getInitials, formatDate } from '@/lib/utils'

interface PacienteHeaderProps {
  paciente: any
  perfil: any
  historico: any
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'success' | 'destructive' | 'warning' | 'outline' }> = {
  ativo: { label: 'Ativo', variant: 'success' },
  inativo: { label: 'Inativo', variant: 'destructive' },
  pausado: { label: 'Pausado', variant: 'warning' },
  alta: { label: 'Alta', variant: 'outline' },
}

export function PacienteHeader({ paciente, perfil, historico }: PacienteHeaderProps) {
  const statusInfo = STATUS_CONFIG[paciente.status] ?? { label: paciente.status, variant: 'outline' as const }
  const age = paciente.data_nascimento
    ? Math.floor((Date.now() - new Date(paciente.data_nascimento).getTime()) / (365.25 * 86400000))
    : null

  // Simulated IA summary
  const iaSummary = historico?.diagnostico
    ? `Paciente com ${historico.diagnostico}. ${historico.historico ? historico.historico.slice(0, 120) + '...' : 'Acompanhamento em evolução.'}`
    : 'Preencha o histórico clínico para obter o resumo inteligente da IA.'

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start gap-5">
          <Avatar className="w-16 h-16 shrink-0">
            <AvatarImage src={paciente.foto_url} />
            <AvatarFallback className="text-xl">{getInitials(paciente.nome)}</AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold">{paciente.nome}</h1>
                  <span className="text-xs text-muted-foreground">ID: #PL-{paciente.id.slice(-4).toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
                  {age && <span>{age} anos</span>}
                  {perfil?.modalidade && <span>{perfil.modalidade}</span>}
                  {perfil?.frequencia_semanal && <span>{perfil.frequencia_semanal}x por semana</span>}
                  <Badge variant={statusInfo.variant} className="text-[10px]">{statusInfo.label}</Badge>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/pacientes/${paciente.id}/editar`}>
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    Editar Perfil
                  </Link>
                </Button>
                <Button size="sm" variant="outline">
                  <Paperclip className="w-3.5 h-3.5 mr-1.5" />
                  Novo Anexo
                </Button>
              </div>
            </div>

            {/* IA Summary */}
            <div className="mt-3 bg-primary/10 border border-primary/20 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-semibold text-primary">Resumo Inteligente (IA)</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{iaSummary}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
