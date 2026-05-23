'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, Save, RotateCcw, User, FileText, Dumbbell, DollarSign, Activity } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  nome_social: z.string().optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  celular: z.string().optional(),
  telefone: z.string().optional(),
  cpf: z.string().optional(),
  rg: z.string().optional(),
  sexo: z.string().optional(),
  estado_civil: z.string().optional(),
  data_nascimento: z.string().optional(),
  profissao: z.string().optional(),
  indicado_por: z.string().optional(),
  cep: z.string().optional(),
  endereco: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  uf: z.string().optional(),
  contato_emergencia: z.string().optional(),
  responsavel_legal: z.string().optional(),
  cpf_responsavel: z.string().optional(),
  autorizacao_lgpd: z.boolean().default(false),
  autorizacao_imagem: z.boolean().default(false),
  status: z.enum(['ativo', 'inativo', 'pausado', 'alta']).default('ativo'),
  // Histórico clínico
  diagnostico: z.string().optional(),
  cid: z.string().optional(),
  historico: z.string().optional(),
  dores: z.string().optional(),
  intensidade_dor: z.coerce.number().min(0).max(10).optional(),
  restricoes: z.string().optional(),
  medicamentos: z.string().optional(),
  alergias: z.string().optional(),
  hernia: z.boolean().default(false),
  protese: z.boolean().default(false),
  hipertensao: z.boolean().default(false),
  diabetes: z.boolean().default(false),
  osteoporose: z.boolean().default(false),
  fibromialgia: z.boolean().default(false),
  // Pilates
  nivel: z.enum(['iniciante', 'intermediario', 'avancado']).optional(),
  modalidade: z.string().optional(),
  frequencia_semanal: z.coerce.number().optional(),
  professor_id: z.string().optional(),
  objetivo_pilates: z.string().optional(),
  // Financeiro
  plano_id: z.string().optional(),
  forma_pagamento: z.string().optional(),
  vencimento_dia: z.coerce.number().optional(),
  valor_mensal: z.coerce.number().optional(),
  convenio_id: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface FormPacienteProps {
  clinicaId: string
  professores: Array<{ id: string; nome: string }>
  planos: Array<{ id: string; nome: string; valor: number; sessoes_mes: number | null }>
  convenios: Array<{ id: string; nome: string }>
  paciente?: any
}

const COMORBIDADES = [
  { key: 'hernia', label: 'Hérnia' },
  { key: 'protese', label: 'Prótese' },
  { key: 'hipertensao', label: 'Hipertensão' },
  { key: 'diabetes', label: 'Diabetes' },
  { key: 'osteoporose', label: 'Osteoporose' },
  { key: 'fibromialgia', label: 'Fibromialgia' },
] as const

export function FormPaciente({ clinicaId, professores, planos, convenios, paciente }: FormPacienteProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fotoPreview, setFotoPreview] = useState<string>(paciente?.foto_url ?? '')
  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('dados-pessoais')

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: paciente ?? { autorizacao_lgpd: false, autorizacao_imagem: false, status: 'ativo' },
  })

  const nomeValue = watch('nome') ?? ''

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFotoFile(file)
    setFotoPreview(URL.createObjectURL(file))
  }

  async function uploadFoto(pacienteId: string): Promise<string | null> {
    if (!fotoFile) return paciente?.foto_url ?? null
    const supabase = createClient()
    const ext = fotoFile.name.split('.').pop()
    const path = `${clinicaId}/${pacienteId}.${ext}`
    const { error } = await supabase.storage.from('avatares').upload(path, fotoFile, { upsert: true })
    if (error) return null
    const { data } = supabase.storage.from('avatares').getPublicUrl(path)
    return data.publicUrl
  }

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    const supabaseRaw = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = supabaseRaw as any

    try {
      // Upsert paciente
      const pacientePayload = {
        clinica_id: clinicaId,
        nome: data.nome,
        nome_social: data.nome_social || null,
        email: data.email || null,
        celular: data.celular || null,
        telefone: data.telefone || null,
        cpf: data.cpf || null,
        rg: data.rg || null,
        sexo: data.sexo || null,
        estado_civil: data.estado_civil || null,
        data_nascimento: data.data_nascimento || null,
        profissao: data.profissao || null,
        indicado_por: data.indicado_por || null,
        cep: data.cep || null,
        endereco: data.endereco || null,
        numero: data.numero || null,
        complemento: data.complemento || null,
        bairro: data.bairro || null,
        cidade: data.cidade || null,
        uf: data.uf || null,
        contato_emergencia: data.contato_emergencia || null,
        responsavel_legal: data.responsavel_legal || null,
        cpf_responsavel: data.cpf_responsavel || null,
        autorizacao_lgpd: data.autorizacao_lgpd,
        autorizacao_imagem: data.autorizacao_imagem,
        status: data.status,
      }

      let pacienteId: string
      if (paciente?.id) {
        await supabase.from('pacientes').update(pacientePayload).eq('id', paciente.id)
        pacienteId = paciente.id
      } else {
        const { data: novo, error: err } = await supabase
          .from('pacientes').insert(pacientePayload).select('id').single()
        if (err || !novo) throw new Error(err?.message ?? 'Erro ao criar paciente')
        pacienteId = novo.id
      }

      // Upload foto
      const fotoUrl = await uploadFoto(pacienteId)
      if (fotoUrl) {
        await supabase.from('pacientes').update({ foto_url: fotoUrl }).eq('id', pacienteId)
      }

      // Histórico clínico
      const historicoPayload = {
        paciente_id: pacienteId,
        clinica_id: clinicaId,
        diagnostico: data.diagnostico || null,
        cid: data.cid || null,
        historico: data.historico || null,
        dores: data.dores || null,
        intensidade_dor: data.intensidade_dor ?? null,
        restricoes: data.restricoes || null,
        medicamentos: data.medicamentos || null,
        alergias: data.alergias || null,
        hernia: data.hernia,
        protese: data.protese,
        hipertensao: data.hipertensao,
        diabetes: data.diabetes,
        osteoporose: data.osteoporose,
        fibromialgia: data.fibromialgia,
      }
      await supabase.from('historico_clinico').upsert(historicoPayload, { onConflict: 'paciente_id' })

      // Perfil Pilates
      if (data.professor_id || data.nivel || data.modalidade) {
        const pilatesPayload = {
          paciente_id: pacienteId,
          clinica_id: clinicaId,
          nivel: data.nivel ?? null,
          modalidade: data.modalidade || null,
          frequencia_semanal: data.frequencia_semanal ?? null,
          professor_id: data.professor_id || null,
          objetivo_pilates: data.objetivo_pilates || null,
        }
        await supabase.from('perfil_pilates').upsert(pilatesPayload, { onConflict: 'paciente_id' })
      }

      // Financeiro
      if (data.plano_id || data.valor_mensal) {
        const finPayload = {
          paciente_id: pacienteId,
          clinica_id: clinicaId,
          plano_id: data.plano_id || null,
          forma_pagamento: data.forma_pagamento || null,
          vencimento_dia: data.vencimento_dia ?? null,
          valor_mensal: data.valor_mensal ?? null,
          convenio_id: data.convenio_id || null,
        }
        await supabase.from('financeiro_paciente').upsert(finPayload, { onConflict: 'paciente_id' })
      }

      router.push(`/pacientes/${pacienteId}`)
      router.refresh()
    } catch (err: any) {
      setError(err.message ?? 'Erro ao salvar paciente')
    } finally {
      setSaving(false)
    }
  }

  const TAB_ICONS = [
    { value: 'dados-pessoais', icon: User, label: 'Dados Pessoais' },
    { value: 'historico', icon: FileText, label: 'Histórico Clínico' },
    { value: 'avaliacao', icon: Activity, label: 'Avaliação Física' },
    { value: 'pilates', icon: Dumbbell, label: 'Sessões Pilates' },
    { value: 'financeiro', icon: DollarSign, label: 'Financeiro' },
  ]

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex gap-5">
        {/* Vertical tab nav */}
        <div className="w-52 shrink-0 space-y-1">
          {TAB_ICONS.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setActiveTab(t.value)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                activeTab === t.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <t.icon className="w-4 h-4 shrink-0" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Form content */}
        <div className="flex-1 min-w-0">
          {/* Dados Pessoais */}
          {activeTab === 'dados-pessoais' && (
            <Card>
              <CardContent className="p-6 space-y-6">
                {/* Photo + header */}
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <Avatar className="w-20 h-20 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <AvatarImage src={fotoPreview} />
                      <AvatarFallback className="text-lg bg-muted">
                        {nomeValue ? getInitials(nomeValue) : <Camera className="w-6 h-6 text-muted-foreground" />}
                      </AvatarFallback>
                    </Avatar>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                    >
                      <Camera className="w-3 h-3 text-white" />
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFotoChange} />
                  </div>
                  <div>
                    <h3 className="font-semibold">Dados de Identificação</h3>
                    <p className="text-sm text-muted-foreground">Complete as informações básicas para iniciar o prontuário eletrônico do paciente.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="nome">Nome Completo <span className="text-destructive">*</span></Label>
                    <Input id="nome" placeholder="Fulano da Silva" {...register('nome')} />
                    {errors.nome && <p className="text-xs text-destructive">{errors.nome.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cpf">CPF</Label>
                    <Input id="cpf" placeholder="000.000.000-00" {...register('cpf')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="celular">Celular / WhatsApp</Label>
                    <Input id="celular" placeholder="(00) 00000-0000" {...register('celular')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="data_nascimento">Data de Nascimento</Label>
                    <Input id="data_nascimento" type="date" {...register('data_nascimento')} />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="email">E-mail</Label>
                    <Input id="email" type="email" placeholder="paciente@email.com" {...register('email')} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sexo">Sexo</Label>
                    <Select onValueChange={v => setValue('sexo', v)} defaultValue={paciente?.sexo}>
                      <SelectTrigger id="sexo">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="masculino">Masculino</SelectItem>
                        <SelectItem value="feminino">Feminino</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                        <SelectItem value="nao_informado">Prefiro não informar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="estado_civil">Estado Civil</Label>
                    <Select onValueChange={v => setValue('estado_civil', v)} defaultValue={paciente?.estado_civil}>
                      <SelectTrigger id="estado_civil"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="solteiro">Solteiro(a)</SelectItem>
                        <SelectItem value="casado">Casado(a)</SelectItem>
                        <SelectItem value="divorciado">Divorciado(a)</SelectItem>
                        <SelectItem value="viuvo">Viúvo(a)</SelectItem>
                        <SelectItem value="uniao_estavel">União estável</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="profissao">Profissão</Label>
                    <Input id="profissao" placeholder="Profissão" {...register('profissao')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="indicado_por">Indicado por</Label>
                    <Input id="indicado_por" placeholder="Nome ou origem" {...register('indicado_por')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="status">Status</Label>
                    <Select onValueChange={v => setValue('status', v as any)} defaultValue={paciente?.status ?? 'ativo'}>
                      <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                        <SelectItem value="pausado">Pausado</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contato_emergencia">Contato de Emergência</Label>
                    <Input id="contato_emergencia" placeholder="Nome e telefone" {...register('contato_emergencia')} />
                  </div>
                </div>

                {/* Endereço */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">Endereço</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="cep">CEP</Label>
                      <Input id="cep" placeholder="00000-000" {...register('cep')} />
                    </div>
                    <div className="sm:col-span-2 space-y-1.5">
                      <Label htmlFor="endereco">Endereço Completo</Label>
                      <Input id="endereco" placeholder="Rua, Avenida..." {...register('endereco')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="numero">Número</Label>
                      <Input id="numero" placeholder="123" {...register('numero')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="complemento">Complemento</Label>
                      <Input id="complemento" placeholder="Apto, Bloco..." {...register('complemento')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bairro">Bairro</Label>
                      <Input id="bairro" placeholder="Bairro" {...register('bairro')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cidade">Cidade</Label>
                      <Input id="cidade" placeholder="Cidade" {...register('cidade')} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="uf">Estado</Label>
                      <Select onValueChange={v => setValue('uf', v)} defaultValue={paciente?.uf}>
                        <SelectTrigger id="uf"><SelectValue placeholder="UF" /></SelectTrigger>
                        <SelectContent>
                          {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                            <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* LGPD */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox id="lgpd" onCheckedChange={v => setValue('autorizacao_lgpd', !!v)} defaultChecked={paciente?.autorizacao_lgpd} />
                    <Label htmlFor="lgpd" className="text-sm font-normal">Autoriza uso de dados (LGPD)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="imagem" onCheckedChange={v => setValue('autorizacao_imagem', !!v)} defaultChecked={paciente?.autorizacao_imagem} />
                    <Label htmlFor="imagem" className="text-sm font-normal">Autoriza uso de imagem</Label>
                  </div>
                </div>

                {/* CPF tip */}
                <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                  <span className="text-amber-400 text-sm">💡</span>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-amber-400">Dica de Produtividade:</strong>{' '}
                    O preenchimento do CPF é obrigatório para a emissão automática de recibos no módulo financeiro.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Histórico Clínico */}
          {activeTab === 'historico' && (
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="diagnostico">Diagnóstico</Label>
                    <Input id="diagnostico" placeholder="Diagnóstico principal" {...register('diagnostico')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cid">CID</Label>
                    <Input id="cid" placeholder="M54.5" {...register('cid')} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="historico">Histórico Clínico</Label>
                  <Textarea id="historico" rows={4} placeholder="Descreva o histórico clínico do paciente..." {...register('historico')} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="dores">Localização das Dores</Label>
                    <Input id="dores" placeholder="Ex: lombar, cervical, joelho" {...register('dores')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="intensidade_dor">Intensidade da Dor (0-10)</Label>
                    <Input id="intensidade_dor" type="number" min={0} max={10} placeholder="0" {...register('intensidade_dor')} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="restricoes">Restrições e Limitações</Label>
                  <Textarea id="restricoes" rows={3} placeholder="Restrições de movimento, postura..." {...register('restricoes')} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="medicamentos">Medicamentos em uso</Label>
                    <Textarea id="medicamentos" rows={3} placeholder="Liste os medicamentos..." {...register('medicamentos')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="alergias">Alergias</Label>
                    <Textarea id="alergias" rows={3} placeholder="Alergias conhecidas..." {...register('alergias')} />
                  </div>
                </div>

                {/* Comorbidades */}
                <div>
                  <Label className="text-sm font-semibold mb-3 block">Comorbidades</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {COMORBIDADES.map(c => (
                      <div key={c.key} className="flex items-center gap-2">
                        <Checkbox
                          id={c.key}
                          onCheckedChange={v => setValue(c.key, !!v)}
                          defaultChecked={(paciente as any)?.[c.key]}
                        />
                        <Label htmlFor={c.key} className="text-sm font-normal cursor-pointer">{c.label}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Avaliação Física */}
          {activeTab === 'avaliacao' && (
            <Card>
              <CardContent className="p-6 space-y-5">
                <p className="text-sm text-muted-foreground">
                  A avaliação física detalhada é realizada diretamente na ficha de avaliação do paciente, com medições de postura, força muscular e flexibilidade.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Peso (kg)</Label>
                    <Input type="number" step="0.1" placeholder="70.0" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Altura (m)</Label>
                    <Input type="number" step="0.01" placeholder="1.70" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>IMC</Label>
                    <Input disabled placeholder="Calculado automaticamente" className="bg-muted" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Objetivos do Paciente</Label>
                  <Textarea rows={4} placeholder="Descreva os objetivos terapêuticos..." />
                </div>
                <div className="space-y-1.5">
                  <Label>Data da Avaliação</Label>
                  <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sessões Pilates */}
          {activeTab === 'pilates' && (
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Professor Responsável</Label>
                    <Select onValueChange={v => setValue('professor_id', v)} defaultValue={paciente?.perfil_pilates?.[0]?.professor_id}>
                      <SelectTrigger><SelectValue placeholder="Selecione o professor" /></SelectTrigger>
                      <SelectContent>
                        {professores.map(p => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Nível</Label>
                    <Select onValueChange={v => setValue('nivel', v as any)} defaultValue={paciente?.perfil_pilates?.[0]?.nivel}>
                      <SelectTrigger><SelectValue placeholder="Selecione o nível" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iniciante">Iniciante</SelectItem>
                        <SelectItem value="intermediario">Intermediário</SelectItem>
                        <SelectItem value="avancado">Avançado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="modalidade">Modalidade</Label>
                    <Input id="modalidade" placeholder="Pilates Clínico, Solo..." {...register('modalidade')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="frequencia_semanal">Frequência Semanal</Label>
                    <Input id="frequencia_semanal" type="number" min={1} max={7} placeholder="2" {...register('frequencia_semanal')} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="objetivo_pilates">Objetivo no Pilates</Label>
                  <Textarea id="objetivo_pilates" rows={3} placeholder="Descreva os objetivos específicos do pilates..." {...register('objetivo_pilates')} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Financeiro */}
          {activeTab === 'financeiro' && (
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Plano</Label>
                    <Select onValueChange={v => setValue('plano_id', v)} defaultValue={paciente?.financeiro_paciente?.[0]?.plano_id}>
                      <SelectTrigger><SelectValue placeholder="Selecione o plano" /></SelectTrigger>
                      <SelectContent>
                        {planos.map(p => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.nome} — R$ {p.valor.toFixed(2)}{p.sessoes_mes ? ` (${p.sessoes_mes}x/mês)` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Forma de Pagamento</Label>
                    <Select onValueChange={v => setValue('forma_pagamento', v)}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pix">PIX</SelectItem>
                        <SelectItem value="credito">Cartão de Crédito</SelectItem>
                        <SelectItem value="debito">Cartão de Débito</SelectItem>
                        <SelectItem value="boleto">Boleto</SelectItem>
                        <SelectItem value="dinheiro">Dinheiro</SelectItem>
                        <SelectItem value="transferencia">Transferência</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="vencimento_dia">Dia de Vencimento</Label>
                    <Input id="vencimento_dia" type="number" min={1} max={31} placeholder="10" {...register('vencimento_dia')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="valor_mensal">Valor Mensal (R$)</Label>
                    <Input id="valor_mensal" type="number" step="0.01" placeholder="0.00" {...register('valor_mensal')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Convênio</Label>
                    <Select onValueChange={v => setValue('convenio_id', v)}>
                      <SelectTrigger><SelectValue placeholder="Nenhum" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Nenhum</SelectItem>
                        {convenios.map(c => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3 text-sm text-destructive mt-4">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <Button
              type="button" variant="outline"
              onClick={() => {
                const tabs = TAB_ICONS.map(t => t.value)
                const idx = tabs.indexOf(activeTab)
                if (idx > 0) setActiveTab(tabs[idx - 1])
              }}
              disabled={activeTab === 'dados-pessoais'}
            >
              ← Anterior
            </Button>
            <div className="flex gap-2">
              {activeTab !== 'financeiro' ? (
                <Button
                  type="button"
                  onClick={() => {
                    const tabs = TAB_ICONS.map(t => t.value)
                    const idx = tabs.indexOf(activeTab)
                    if (idx < tabs.length - 1) setActiveTab(tabs[idx + 1])
                  }}
                >
                  Próximo →
                </Button>
              ) : (
                <>
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Resetar
                  </Button>
                  <Button type="submit" disabled={saving}>
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Salvando...' : 'Salvar Paciente'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}

const TAB_ICONS = [
  { value: 'dados-pessoais', icon: User, label: 'Dados Pessoais' },
  { value: 'historico', icon: FileText, label: 'Histórico Clínico' },
  { value: 'avaliacao', icon: Activity, label: 'Avaliação Física' },
  { value: 'pilates', icon: Dumbbell, label: 'Sessões Pilates' },
  { value: 'financeiro', icon: DollarSign, label: 'Financeiro' },
]
