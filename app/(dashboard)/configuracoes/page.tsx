import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ConfiguracoesView } from '@/components/configuracoes/configuracoes-view'

export default async function ConfiguracoesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: usuario } = await supabase
    .from('usuarios').select('*, clinicas(*)').eq('id', user.id).single()
  if (!usuario) redirect('/login')

  const u = usuario as any
  if (u.perfil !== 'administrador') redirect('/dashboard')

  const sb = supabase as any
  const clinicaId = u.clinica_id as string

  const [{ data: usuarios }, { data: planos }, { data: convenios }] = await Promise.all([
    sb.from('usuarios').select('id, nome, email, perfil, avatar_url, ativo').eq('clinica_id', clinicaId).order('nome'),
    sb.from('planos').select('*').eq('clinica_id', clinicaId).order('nome'),
    sb.from('convenios').select('*').eq('clinica_id', clinicaId).order('nome'),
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
          <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Gerencie usuários, planos, convênios e dados da clínica.
          </p>
        </div>

        <ConfiguracoesView
          clinica={u.clinicas}
          usuarios={(usuarios ?? []) as any[]}
          planos={(planos ?? []) as any[]}
          convenios={(convenios ?? []) as any[]}
          currentUserId={user.id}
        />
      </div>
    </div>
  )
}
