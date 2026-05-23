import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { FormPaciente } from '@/components/pacientes/form-paciente'
import { Button } from '@/components/ui/button'
import { ChevronLeft } from 'lucide-react'

export default async function NovoPacientePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(nome)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  const clinicaId = u.clinica_id as string

  const [
    { data: professores },
    { data: planos },
    { data: convenios },
  ] = await Promise.all([
    supabase.from('usuarios').select('id, nome')
      .eq('clinica_id', clinicaId)
      .in('perfil', ['administrador', 'funcionario']).order('nome'),
    supabase.from('planos').select('id, nome, valor, sessoes_mes')
      .eq('clinica_id', clinicaId).eq('ativo', true).order('nome'),
    supabase.from('convenios').select('id, nome')
      .eq('clinica_id', clinicaId).eq('ativo', true).order('nome'),
  ])

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto space-y-5">
          {/* Breadcrumb */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/pacientes">
                <ChevronLeft className="w-4 h-4 mr-1" />
                Pacientes
              </Link>
            </Button>
            <span className="text-muted-foreground">/</span>
            <p className="text-sm text-muted-foreground">Gestão de Pacientes</p>
          </div>

          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Cadastro de Novo Paciente</h1>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href="/pacientes">Cancelar</Link>
              </Button>
            </div>
          </div>

          <FormPaciente
            clinicaId={clinicaId}
            professores={(professores ?? []) as any[]}
            planos={(planos ?? []) as any[]}
            convenios={(convenios ?? []) as any[]}
          />
        </div>
      </div>
    </div>
  )
}
