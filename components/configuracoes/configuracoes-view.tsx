'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Building2, Users, CreditCard, Heart, Save, Plus, Trash2, Shield, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { cn, getInitials } from '@/lib/utils'

interface ConfiguracoesViewProps {
  clinica: any
  usuarios: any[]
  planos: any[]
  convenios: any[]
  currentUserId: string
}

const TABS = [
  { id: 'clinica', label: 'Clínica', icon: Building2 },
  { id: 'usuarios', label: 'Usuários', icon: Users },
  { id: 'planos', label: 'Planos', icon: CreditCard },
  { id: 'convenios', label: 'Convênios', icon: Heart },
]

const PERFIL_CONFIG: Record<string, { label: string; color: string }> = {
  administrador: { label: 'Admin', color: 'bg-red-500/10 text-red-400 border-red-500/30' },
  professor: { label: 'Professor', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  recepcionista: { label: 'Recepção', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  paciente: { label: 'Paciente', color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30' },
}

export function ConfiguracoesView({ clinica, usuarios, planos, convenios, currentUserId }: ConfiguracoesViewProps) {
  const [activeTab, setActiveTab] = useState('clinica')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [localPlanos, setLocalPlanos] = useState<any[]>(planos)
  const [localConvenios, setLocalConvenios] = useState<any[]>(convenios)
  const [newPlanoNome, setNewPlanoNome] = useState('')
  const [newPlanoValor, setNewPlanoValor] = useState('')
  const [newConvenioNome, setNewConvenioNome] = useState('')

  const { register, handleSubmit } = useForm({
    defaultValues: {
      nome: clinica?.nome ?? '',
      telefone: clinica?.telefone ?? '',
      email: clinica?.email ?? '',
      endereco: clinica?.endereco ?? '',
      cnpj: clinica?.cnpj ?? '',
    },
  })

  async function saveClinica(data: any) {
    setSaving(true)
    try {
      await fetch('/api/clinica', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  async function addPlano() {
    if (!newPlanoNome) return
    const res = await fetch('/api/planos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: newPlanoNome, valor_mensal: parseFloat(newPlanoValor) || 0 }),
    })
    if (res.ok) {
      const json = await res.json()
      setLocalPlanos(prev => [...prev, json])
      setNewPlanoNome('')
      setNewPlanoValor('')
    }
  }

  async function removePlano(id: string) {
    await fetch(`/api/planos?id=${id}`, { method: 'DELETE' })
    setLocalPlanos(prev => prev.filter(p => p.id !== id))
  }

  async function addConvenio() {
    if (!newConvenioNome) return
    const res = await fetch('/api/convenios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: newConvenioNome }),
    })
    if (res.ok) {
      const json = await res.json()
      setLocalConvenios(prev => [...prev, json])
      setNewConvenioNome('')
    }
  }

  async function removeConvenio(id: string) {
    await fetch(`/api/convenios?id=${id}`, { method: 'DELETE' })
    setLocalConvenios(prev => prev.filter(c => c.id !== id))
  }

  async function toggleUsuarioAtivo(id: string, ativo: boolean) {
    await fetch('/api/usuarios', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ativo }),
    })
  }

  return (
    <div className="flex gap-6">
      {/* Sidebar tabs */}
      <div className="w-44 shrink-0">
        <nav className="space-y-1">
          {TABS.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-2xl">
        {activeTab === 'clinica' && (
          <form onSubmit={handleSubmit(saveClinica)} className="space-y-4">
            <h2 className="text-base font-semibold">Dados da clínica</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Nome da clínica</Label>
                <Input {...register('nome')} placeholder="ClinilifeAgend" />
              </div>
              <div className="space-y-1.5">
                <Label>Telefone</Label>
                <Input {...register('telefone')} placeholder="(11) 99999-9999" />
              </div>
              <div className="space-y-1.5">
                <Label>E-mail</Label>
                <Input {...register('email')} type="email" placeholder="contato@clinica.com" />
              </div>
              <div className="space-y-1.5">
                <Label>CNPJ</Label>
                <Input {...register('cnpj')} placeholder="00.000.000/0000-00" />
              </div>
              <div className="space-y-1.5">
                <Label>Endereço</Label>
                <Input {...register('endereco')} placeholder="Rua, número, bairro, cidade" />
              </div>
            </div>
            <Button type="submit" disabled={saving} className="gap-2">
              <Save className="w-4 h-4" />
              {success ? 'Salvo!' : saving ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </form>
        )}

        {activeTab === 'usuarios' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Usuários ({usuarios.length})</h2>
            </div>
            <div className="space-y-2">
              {usuarios.map(u => {
                const perfilCfg = PERFIL_CONFIG[u.perfil] ?? PERFIL_CONFIG.paciente
                return (
                  <div
                    key={u.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card"
                  >
                    <Avatar className="w-9 h-9">
                      <AvatarImage src={u.avatar_url} />
                      <AvatarFallback className="text-xs">{getInitials(u.nome)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{u.nome}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{u.email}</p>
                    </div>
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border shrink-0', perfilCfg.color)}>
                      {perfilCfg.label}
                    </span>
                    {u.id !== currentUserId && (
                      <button
                        onClick={() => toggleUsuarioAtivo(u.id, !u.ativo)}
                        className={cn(
                          'text-[10px] px-2 py-0.5 rounded-md border transition-colors',
                          u.ativo
                            ? 'border-border text-muted-foreground hover:text-destructive hover:border-destructive'
                            : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                        )}
                      >
                        {u.ativo ? 'Desativar' : 'Ativar'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'planos' && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Planos de atendimento</h2>
            <div className="space-y-2">
              {localPlanos.map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.nome}</p>
                    {p.valor_mensal > 0 && (
                      <p className="text-[11px] text-muted-foreground">R$ {Number(p.valor_mensal).toFixed(2)}/mês</p>
                    )}
                  </div>
                  <button
                    onClick={() => removePlano(p.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex gap-2">
              <Input
                placeholder="Nome do plano"
                value={newPlanoNome}
                onChange={e => setNewPlanoNome(e.target.value)}
                className="flex-1"
              />
              <Input
                placeholder="Valor"
                value={newPlanoValor}
                onChange={e => setNewPlanoValor(e.target.value)}
                className="w-24"
              />
              <Button onClick={addPlano} size="sm" variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'convenios' && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Convênios</h2>
            <div className="space-y-2">
              {localConvenios.map(c => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
                  <p className="text-sm font-medium flex-1">{c.nome}</p>
                  <button
                    onClick={() => removeConvenio(c.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex gap-2">
              <Input
                placeholder="Nome do convênio"
                value={newConvenioNome}
                onChange={e => setNewConvenioNome(e.target.value)}
                className="flex-1"
              />
              <Button onClick={addConvenio} size="sm" variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
