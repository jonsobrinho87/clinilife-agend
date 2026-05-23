import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { ProntuarioTimeline } from '@/components/pacientes/prontuario-timeline'
import { PacienteHeader } from '@/components/pacientes/paciente-header'
import { PacienteAnexos } from '@/components/pacientes/paciente-anexos'
import { GraficoDor } from '@/components/pacientes/grafico-dor'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Pencil, Paperclip } from 'lucide-react'

interface PageProps {
  params: { id: string }
}

export default async function PacientePerfilPage({ params }: PageProps) {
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
    { data: evolucoes },
    { data: anexos },
    { data: perfil },
    { data: historico },
    { data: financeiro },
  ] = await Promise.all([
    supabase.from('pacientes').select('*').eq('id', params.id).eq('clinica_id', clinicaId).single(),
    supabase.from('evolucoes')
      .select('*, usuarios!professor_id(nome)')
      .eq('paciente_id', params.id)
      .eq('clinica_id', clinicaId)
      .order('data_sessao', { ascending: false })
      .limit(20),
    supabase.from('anexos')
      .select('*')
      .eq('paciente_id', params.id)
      .eq('clinica_id', clinicaId)
      .order('criado_em', { ascending: false }),
    supabase.from('perfil_pilates')
      .select('*, usuarios!professor_id(nome)')
      .eq('paciente_id', params.id)
      .single(),
    supabase.from('historico_clinico')
      .select('*')
      .eq('paciente_id', params.id)
      .single(),
    supabase.from('financeiro_paciente')
      .select('*, planos(nome, valor, sessoes_mes)')
      .eq('paciente_id', params.id)
      .single(),
  ])

  if (!paciente) notFound()

  return (
    <div className="flex flex-col flex-1">
      <Header
        clinicaNome={u.clinicas?.nome ?? 'Minha Clínica'}
        user={{ nome: u.nome, avatar_url: u.avatar_url, perfil: u.perfil }}
        showSearch={false}
      />

      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Back */}
          <Button variant="ghost" size="sm" asChild>
            <Link href="/pacientes">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Lista de Pacientes
            </Link>
          </Button>

          {/* Patient header card */}
          <PacienteHeader
            paciente={paciente as any}
            perfil={(perfil as any) ?? null}
            historico={(historico as any) ?? null}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Main content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="timeline">
                <TabsList className="w-full justify-start h-auto p-1 gap-1">
                  <TabsTrigger value="timeline" className="text-xs">Linha do Tempo</TabsTrigger>
                  <TabsTrigger value="avaliacoes" className="text-xs">Avaliações</TabsTrigger>
                  <TabsTrigger value="anexos" className="text-xs flex items-center gap-1">
                    <Paperclip className="w-3 h-3" />
                    Anexos
                    {(anexos?.length ?? 0) > 0 && (
                      <span className="bg-primary/20 text-primary text-[10px] px-1.5 rounded-full">
                        {anexos?.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="financeiro" className="text-xs">Financeiro</TabsTrigger>
                </TabsList>

                <TabsContent value="timeline" className="mt-4">
                  <ProntuarioTimeline
                    evolucoes={(evolucoes ?? []) as any[]}
                    pacienteId={params.id}
                    clinicaId={clinicaId}
                  />
                </TabsContent>

                <TabsContent value="avaliacoes" className="mt-4">
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-sm">Nenhuma avaliação registrada</p>
                    <Button variant="outline" size="sm" className="mt-3">Nova Avaliação</Button>
                  </div>
                </TabsContent>

                <TabsContent value="anexos" className="mt-4">
                  <PacienteAnexos
                    anexos={(anexos ?? []) as any[]}
                    pacienteId={params.id}
                    clinicaId={clinicaId}
                  />
                </TabsContent>

                <TabsContent value="financeiro" className="mt-4">
                  <FinanceiroResumoPaciente financeiro={(financeiro as any) ?? null} />
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <GraficoDor evolucoes={(evolucoes ?? []) as any[]} />

              {/* Últimos Anexos */}
              <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Últimos Anexos</h3>
                  <Button variant="ghost" size="sm" className="text-xs h-7">+ Novo</Button>
                </div>
                {(anexos ?? []).slice(0, 3).map((a: any) => (
                  <a
                    key={a.id}
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                      <Paperclip className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">{a.nome}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(a.criado_em).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </a>
                ))}
                {(anexos ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">Nenhum anexo</p>
                )}
                <Button variant="ghost" size="sm" className="w-full text-xs border border-dashed border-border">
                  Acesse o ícone para upload
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FinanceiroResumoPaciente({ financeiro }: { financeiro: any }) {
  if (!financeiro) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-sm">Nenhuma configuração financeira</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Plano</p>
          <p className="font-semibold mt-1">{financeiro.planos?.nome ?? '—'}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Valor Mensal</p>
          <p className="font-semibold mt-1">
            {financeiro.valor_mensal ? `R$ ${financeiro.valor_mensal.toFixed(2)}` : '—'}
          </p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Sessões Disponíveis</p>
          <p className="font-semibold mt-1">{financeiro.sessoes_disponiveis ?? '—'}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground">Status</p>
          <p className={`font-semibold mt-1 ${financeiro.inadimplente ? 'text-destructive' : 'text-emerald-400'}`}>
            {financeiro.inadimplente ? 'Inadimplente' : 'Em dia'}
          </p>
        </div>
      </div>
    </div>
  )
}
