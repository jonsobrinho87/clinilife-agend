import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { MapaSalas } from '@/components/aparelhos/mapa-salas'
import { AparelhoStats } from '@/components/aparelhos/aparelho-stats'

export default async function AparelhosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string
  const now = new Date().toISOString()

  const sb = supabase as any

  const [
    { data: salas },
    { data: aparelhos },
    { data: agendamentosAtivos },
    { data: bloqueios },
  ] = await Promise.all([
    sb.from('salas').select('*').eq('clinica_id', clinicaId).eq('ativa', true).order('nome'),
    sb.from('aparelhos').select('*').eq('clinica_id', clinicaId).order('nome'),
    sb.from('agendamentos')
      .select('*, pacientes(nome, foto_url), usuarios!professor_id(nome)')
      .eq('clinica_id', clinicaId)
      .in('status', ['presente', 'confirmado'])
      .lte('data_hora_inicio', now)
      .gte('data_hora_fim', now),
    sb.from('bloqueios_aparelho')
      .select('*')
      .eq('clinica_id', clinicaId)
      .lte('inicio', now)
      .gte('fim', now),
  ])

  const { data: proximos } = await sb
    .from('agendamentos')
    .select('aparelho_id, data_hora_inicio, pacientes(nome)')
    .eq('clinica_id', clinicaId)
    .in('status', ['agendado', 'confirmado'])
    .gte('data_hora_inicio', now)
    .order('data_hora_inicio')
    .limit(50)

  const aparelhosArr = (aparelhos ?? []) as any[]
  const totalAtivos = aparelhosArr.filter((a: any) => a.ativo && !a.em_manutencao).length
  const emManutencao = aparelhosArr.filter((a: any) => a.em_manutencao).length
  const ocupados = agendamentosAtivos?.length ?? 0
  const ocupacaoPercent = totalAtivos > 0 ? Math.round((ocupados / totalAtivos) * 100) : 0

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 space-y-5 overflow-auto">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mapa de Aparelhos</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Gerencie a ocupação e disponibilidade dos equipamentos em tempo real.
            </p>
          </div>
        </div>

        <MapaSalas
          salas={(salas ?? []) as any[]}
          aparelhos={aparelhosArr}
          agendamentosAtivos={(agendamentosAtivos ?? []) as any[]}
          bloqueios={(bloqueios ?? []) as any[]}
          proximos={(proximos ?? []) as any[]}
          clinicaId={clinicaId}
          perfil={u.perfil}
        />

        <AparelhoStats
          totalAtivos={totalAtivos}
          emManutencao={emManutencao}
          ocupados={ocupados}
          ocupacaoPercent={ocupacaoPercent}
        />
      </div>
    </div>
  )
}
