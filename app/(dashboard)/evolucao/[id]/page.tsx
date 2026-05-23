import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { FormEvolucao } from '@/components/evolucao/form-evolucao'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { getInitials } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EvolucaoPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const sb = supabase as any

  // Fetch appointment with related data
  const { data: agendamento } = await sb
    .from('agendamentos')
    .select('*, pacientes(id, nome, foto_url, data_nascimento), usuarios!professor_id(id, nome), aparelhos(id, nome)')
    .eq('id', params.id)
    .eq('clinica_id', u.clinica_id)
    .single()

  if (!agendamento) notFound()

  // Check existing evolution
  const { data: existingEvolucao } = await sb
    .from('evolucoes')
    .select('*')
    .eq('agendamento_id', params.id)
    .single()

  const paciente = agendamento.pacientes
  const professor = agendamento.usuarios
  const inicio = new Date(agendamento.data_hora_inicio)
  const fim = new Date(agendamento.data_hora_fim)

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Back */}
          <Link
            href="/agenda"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para agenda
          </Link>

          {/* Session info card */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold">
                {existingEvolucao ? 'Editar Evolução' : 'Registrar Evolução'}
              </h1>
              <Badge variant={agendamento.status === 'presente' ? 'success' : 'default'}>
                {agendamento.status}
              </Badge>
            </div>

            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={paciente?.foto_url} />
                <AvatarFallback>{getInitials(paciente?.nome ?? '')}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{paciente?.nome}</p>
                <p className="text-xs text-muted-foreground">
                  Prof. {professor?.nome} · {format(inicio, "EEEE, d 'de' MMMM", { locale: ptBR })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(inicio, 'HH:mm')} – {format(fim, 'HH:mm')} ·{' '}
                  {agendamento.tipo_sessao ?? 'Sessão'}
                  {agendamento.aparelhos && ` · ${agendamento.aparelhos.nome}`}
                </p>
              </div>
            </div>
          </div>

          <FormEvolucao agendamento={agendamento} existingEvolucao={existingEvolucao} />
        </div>
      </div>
    </div>
  )
}
