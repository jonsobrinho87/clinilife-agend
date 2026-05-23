import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { PacientesTable } from '@/components/pacientes/pacientes-table'
import { PacientesStats } from '@/components/pacientes/pacientes-stats'
import { PacientesFiltros } from '@/components/pacientes/pacientes-filtros'
import { Button } from '@/components/ui/button'
import { UserPlus } from 'lucide-react'

interface SearchParams {
  status?: string
  professor?: string
  plano?: string
  q?: string
  page?: string
}

export default async function PacientesPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string
  const page = Number(searchParams.page ?? 1)
  const pageSize = 10
  const offset = (page - 1) * pageSize

  // Build query
  let query = supabase
    .from('pacientes')
    .select(`
      id, nome, email, celular, status, foto_url, criado_em,
      financeiro_paciente(plano_id),
      perfil_pilates(professor_id, usuarios!professor_id(nome))
    `, { count: 'exact' })
    .eq('clinica_id', clinicaId)
    .order('nome')
    .range(offset, offset + pageSize - 1)

  if (searchParams.status && searchParams.status !== 'todos') {
    query = query.eq('status', searchParams.status)
  }
  if (searchParams.q) {
    query = query.ilike('nome', `%${searchParams.q}%`)
  }

  const { data: pacientes, count } = await query

  // Stats
  const [
    { count: totalAtivos },
    { count: aguardando },
    { count: faltasSemana },
  ] = await Promise.all([
    supabase.from('pacientes').select('*', { count: 'exact', head: true })
      .eq('clinica_id', clinicaId).eq('status', 'ativo'),
    supabase.from('pacientes').select('*', { count: 'exact', head: true })
      .eq('clinica_id', clinicaId).eq('status', 'pausado'),
    supabase.from('agendamentos').select('*', { count: 'exact', head: true })
      .eq('clinica_id', clinicaId).eq('status', 'falta')
      .gte('data_hora_inicio', new Date(Date.now() - 7 * 86400000).toISOString()),
  ])

  // Professors list for filter
  const { data: professores } = await supabase
    .from('usuarios').select('id, nome')
    .eq('clinica_id', clinicaId)
    .in('perfil', ['administrador', 'funcionario'])
    .order('nome')

  const { data: planos } = await supabase
    .from('planos').select('id, nome')
    .eq('clinica_id', clinicaId)

  const totalPages = Math.ceil((count ?? 0) / pageSize)

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        searchPlaceholder="Buscar paciente..."
      />

      <div className="flex-1 p-6 space-y-5 overflow-auto">
        {/* Title + CTA */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Lista de Pacientes</h1>
          <Button asChild>
            <Link href="/pacientes/novo">
              <UserPlus className="w-4 h-4 mr-2" />
              Novo Paciente
            </Link>
          </Button>
        </div>

        {/* Filtros */}
        <PacientesFiltros
          professores={(professores ?? []) as any[]}
          currentStatus={searchParams.status}
          currentProfessor={searchParams.professor}
        />

        {/* Tabela */}
        <PacientesTable
          pacientes={(pacientes ?? []) as any[]}
          totalPages={totalPages}
          currentPage={page}
          total={count ?? 0}
          planos={(planos ?? []) as any[]}
        />

        {/* Stats */}
        <PacientesStats
          total={count ?? 0}
          ativos={totalAtivos ?? 0}
          aguardando={aguardando ?? 0}
          faltas={faltasSemana ?? 0}
        />
      </div>
    </div>
  )
}
