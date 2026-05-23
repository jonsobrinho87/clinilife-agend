import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { MetricCard } from '@/components/dashboard/metric-card'
import { AgendaHoje } from '@/components/dashboard/agenda-hoje'
import { AlertasEvasao } from '@/components/dashboard/alertas-evasao'
import { GraficoOcupacao } from '@/components/dashboard/grafico-ocupacao'
import { GraficoFaturamento } from '@/components/dashboard/grafico-faturamento'
import { Users, Calendar, CheckCircle, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios')
    .select('*, clinicas(*)')
    .eq('id', user.id)
    .single()

  if (!usuario) redirect('/login')
  const u = usuario as any
  const clinicaId = u.clinica_id as string
  const clinica = u.clinicas

  // Fetch metrics in parallel
  const today = new Date().toISOString().split('T')[0]
  const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
  const lastDay = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString()

  const [
    { count: totalPacientes },
    { count: sessoesHoje },
    { data: agendamentosHoje },
    { data: lancamentosMes },
    { data: _evolucoes30d },
  ] = await Promise.all([
    supabase.from('pacientes').select('*', { count: 'exact', head: true })
      .eq('clinica_id', clinicaId).eq('status', 'ativo'),
    supabase.from('agendamentos').select('*', { count: 'exact', head: true })
      .eq('clinica_id', clinicaId)
      .gte('data_hora_inicio', today + 'T00:00:00')
      .lte('data_hora_inicio', today + 'T23:59:59'),
    supabase.from('agendamentos')
      .select('*, pacientes(nome, foto_url), salas(nome), aparelhos(nome)')
      .eq('clinica_id', clinicaId)
      .gte('data_hora_inicio', today + 'T00:00:00')
      .lte('data_hora_inicio', today + 'T23:59:59')
      .order('data_hora_inicio'),
    supabase.from('lancamentos').select('valor, status, tipo')
      .eq('clinica_id', clinicaId)
      .eq('tipo', 'receita')
      .gte('criado_em', firstDay)
      .lte('criado_em', lastDay),
    supabase.from('evolucoes').select('paciente_id, data_sessao')
      .eq('clinica_id', clinicaId)
      .gte('data_sessao', new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]),
  ])

  const lancamentos = lancamentosMes as Array<{ valor: number; status: string; tipo: string }> | null
  const faturamentoMes = lancamentos?.filter(l => l.status === 'pago').reduce((acc, l) => acc + l.valor, 0) ?? 0
  const totalSessoes = sessoesHoje ?? 0
  const agendamentos = agendamentosHoje as Array<{ id: string; status: string; data_hora_inicio: string; pacientes: any; aparelhos: any }> | null
  const presentes = agendamentos?.filter(a => a.status === 'presente').length ?? 0
  const taxaPresenca = totalSessoes > 0 ? Math.round((presentes / totalSessoes) * 100) : 0

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={clinica?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Pacientes Ativos"
            value={String(totalPacientes ?? 0)}
            delta="+4% este mês"
            deltaPositive
            icon={<Users className="w-4 h-4" />}
          />
          <MetricCard
            title="Sessões Hoje"
            value={String(totalSessoes)}
            delta={`Meta: 30`}
            icon={<Calendar className="w-4 h-4" />}
          />
          <MetricCard
            title="Taxa de Presença"
            value={`${taxaPresenca}%`}
            delta="+2% vs ont."
            deltaPositive
            icon={<CheckCircle className="w-4 h-4" />}
          />
          <MetricCard
            title="Faturamento Mensal"
            value={formatCurrency(faturamentoMes)}
            delta="On Track"
            icon={<DollarSign className="w-4 h-4" />}
          />
        </div>

        {/* Charts + Today's agenda */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <GraficoOcupacao clinicaId={clinicaId} />
            <GraficoFaturamento clinicaId={clinicaId} />
          </div>
          <div className="space-y-4">
            <AgendaHoje agendamentos={agendamentos ?? []} />
            <AlertasEvasao clinicaId={clinicaId} />
          </div>
        </div>
      </div>
    </div>
  )
}
