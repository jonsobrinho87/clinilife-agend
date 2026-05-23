import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { RelatoriosView } from '@/components/relatorios/relatorios-view'
import { subMonths, startOfMonth } from 'date-fns'

export default async function RelatoriosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string

  if (u.perfil === 'paciente') redirect('/dashboard')

  const sb = supabase as any
  const twelveMonthsAgo = subMonths(startOfMonth(new Date()), 11).toISOString()

  const [
    { data: agendamentos },
    { data: lancamentos },
    { data: pacientes },
    { data: evolucoes },
  ] = await Promise.all([
    sb.from('agendamentos')
      .select('id, status, data_hora_inicio, professor_id, aparelho_id')
      .eq('clinica_id', clinicaId)
      .gte('data_hora_inicio', twelveMonthsAgo)
      .order('data_hora_inicio'),
    sb.from('lancamentos_financeiros')
      .select('id, tipo, status, valor, data_vencimento')
      .eq('clinica_id', clinicaId)
      .gte('data_vencimento', twelveMonthsAgo),
    sb.from('pacientes')
      .select('id, status, created_at')
      .eq('clinica_id', clinicaId),
    sb.from('evolucoes')
      .select('id, dor_antes, dor_depois, intensidade, created_at')
      .eq('clinica_id', clinicaId)
      .gte('created_at', twelveMonthsAgo),
  ])

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 overflow-auto">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Análise de desempenho, ocupação e resultados da clínica.
          </p>
        </div>

        <RelatoriosView
          agendamentos={(agendamentos ?? []) as any[]}
          lancamentos={(lancamentos ?? []) as any[]}
          pacientes={(pacientes ?? []) as any[]}
          evolucoes={(evolucoes ?? []) as any[]}
        />
      </div>
    </div>
  )
}
