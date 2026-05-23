'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  LayoutDashboard,
  Calendar,
  Dumbbell,
  Users,
  DollarSign,
  BarChart3,
  Settings,
  Plus,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/agenda', icon: Calendar, label: 'Agenda' },
  { href: '/pacientes', icon: Users, label: 'Pacientes' },
  { href: '/aparelhos', icon: Dumbbell, label: 'Mapa de Aparelhos' },
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/financeiro', icon: DollarSign, label: 'Financeiro' },
  { href: '/relatorios', icon: BarChart3, label: 'Relatórios' },
  { href: '/configuracoes', icon: Settings, label: 'Configurações' },
]

interface SidebarProps {
  user: { nome: string; email: string; avatar_url?: string | null; perfil: string }
  clinica: { nome: string }
}

export function Sidebar({ user, clinica }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20">
          <Activity className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="font-bold text-sidebar-foreground text-sm leading-none">ClinilifeAgend</p>
          <p className="text-[10px] text-muted-foreground/60 tracking-widest uppercase">
            Clinic Management
          </p>
        </div>
      </div>

      <ScrollArea className="flex-1 py-4">
        {/* Clinic name */}
        <p className="px-6 py-2 text-xs text-muted-foreground/50 uppercase tracking-wider font-semibold">
          {clinica.nome}
        </p>

        {/* Nav */}
        <nav className="px-3 space-y-0.5">
          {navItems.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      {/* New appointment CTA */}
      <div className="px-4 py-3 border-t border-sidebar-border">
        <Button asChild className="w-full gap-2" size="sm">
          <Link href="/agenda?novo=1">
            <Plus className="w-4 h-4" />
            Novo Agendamento
          </Link>
        </Button>
      </div>

      {/* User */}
      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarImage src={user.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs">
              {user.nome.split(' ').slice(0, 2).map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user.nome}</p>
            <p className="text-xs text-muted-foreground/60 capitalize">{user.perfil}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
