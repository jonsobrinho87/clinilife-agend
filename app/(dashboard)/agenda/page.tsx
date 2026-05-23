import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { AgendaView } from '@/components/agenda/agenda-view'
import { startOfWeek, endOfWeek, addDays } from 'date-fns'

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: { aparelho?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string
  const sb = supabase as any

  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = addDays(weekStart, 7)

  const [
    { data: pacientes },
    { data: professores },
    { data: aparelhos },
    { data: agendamentos },
  ] = await Promise.all([
    sb.from('pacientes').select('id, nome').eq('clinica_id', clinicaId).eq('status', 'ativo').order('nome'),
    sb.from('usuarios').select('id, nome').eq('clinica_id', clinicaId).in('perfil', ['professor', 'administrador']).order('nome'),
    sb.from('aparelhos').select('id, nome, tipo').eq('clinica_id', clinicaId).eq('ativo', true).order('nome'),
    sb.from('agendamentos')
      .select('*, pacientes(id, nome, foto_url, telefone), usuarios!professor_id(id, nome), aparelhos(id, nome, tipo)')
      .eq('clinica_id', clinicaId)
      .gte('data_hora_inicio', weekStart.toISOString())
      .lte('data_hora_inicio', weekEnd.toISOString())
      .not('status', 'in', '("cancelado","remarcado")')
      .order('data_hora_inicio'),
  ])

  return (
    <div className="flex flex-col flex-1 h-full">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 flex flex-col gap-4 overflow-hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agenda</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Visualize e gerencie os agendamentos da semana.
          </p>
        </div>

        <AgendaView
          initialAgendamentos={(agendamentos ?? []) as any[]}
          pacientes={(pacientes ?? []) as any[]}
          professores={(professores ?? []) as any[]}
          aparelhos={(aparelhos ?? []) as any[]}
          clinicaId={clinicaId}
          perfil={u.perfil}
          defaultAparelhoId={searchParams.aparelho}
        />
      </div>
    </div>
  )
}
