import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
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
  const clinica = u.clinicas

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        user={{
          nome: u.nome,
          email: u.email,
          avatar_url: u.avatar_url,
          perfil: u.perfil,
        }}
        clinica={{ nome: clinica?.nome ?? 'Minha Clínica' }}
      />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
