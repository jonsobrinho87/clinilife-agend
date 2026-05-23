import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { FormPaciente } from '@/components/pacientes/form-paciente'
import { Button } from '@/components/ui/button'
import { ChevronLeft } from 'lucide-react'

interface PageProps {
  params: { id: string }
}

export default async function EditarPacientePage({ params }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string

  const [
    { data: paciente },
    { data: historico },
    { data: perfil },
    { data: financeiro },
    { data: professores },
    { data: planos },
    { data: convenios },
  ] = await Promise.all([
    supabase.from('pacientes').select('*').eq('id', params.id).eq('clinica_id', clinicaId).single(),
    supabase.from('historico_clinico').select('*').eq('paciente_id', params.id).single(),
    supabase.from('perfil_pilates').select('*').eq('paciente_id', params.id).single(),
    supabase.from('financeiro_paciente').select('*').eq('paciente_id', params.id).single(),
    supabase.from('usuarios').select('id, nome').eq('clinica_id', clinicaId).in('perfil', ['administrador', 'funcionario']).order('nome'),
    supabase.from('planos').select('id, nome, valor, sessoes_mes').eq('clinica_id', clinicaId).eq('ativo', true).order('nome'),
    supabase.from('convenios').select('id, nome').eq('clinica_id', clinicaId).eq('ativo', true).order('nome'),
  ])

  if (!paciente) notFound()

  const formDefaults = Object.assign(
    {},
    paciente ?? {},
    historico ?? {},
    perfil ?? {},
    financeiro ?? {}
  )

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/pacientes/${params.id}`}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                Voltar ao Perfil
              </Link>
            </Button>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Editar Paciente</h1>

          <FormPaciente
            clinicaId={clinicaId}
            professores={(professores ?? []) as any[]}
            planos={(planos ?? []) as any[]}
            convenios={(convenios ?? []) as any[]}
            paciente={formDefaults}
          />
        </div>
      </div>
    </div>
  )
}
