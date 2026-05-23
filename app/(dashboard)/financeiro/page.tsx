import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { FinanceiroDashboard } from '@/components/financeiro/financeiro-dashboard'
import { startOfMonth, subMonths } from 'date-fns'

export default async function FinanceiroPage() {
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
  const sixMonthsAgo = subMonths(startOfMonth(new Date()), 5).toISOString()

  const [{ data: lancamentos }, { data: pacientes }] = await Promise.all([
    sb.from('lancamentos_financeiros')
      .select('*, pacientes(id, nome)')
      .eq('clinica_id', clinicaId)
      .gte('data_vencimento', sixMonthsAgo)
      .order('data_vencimento', { ascending: false })
      .limit(500),
    sb.from('pacientes')
      .select('id, nome')
      .eq('clinica_id', clinicaId)
      .eq('status', 'ativo')
      .order('nome'),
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
          <h1 className="text-2xl font-bold tracking-tight">Financeiro</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Controle de receitas, despesas e inadimplência da clínica.
          </p>
        </div>

        <FinanceiroDashboard
          initialLancamentos={(lancamentos ?? []) as any[]}
          pacientes={(pacientes ?? []) as any[]}
        />
      </div>
    </div>
  )
}
