'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const schema = z.object({
  tipo: z.enum(['receita', 'despesa']),
  descricao: z.string().min(1, 'Descrição obrigatória'),
  valor: z.string().min(1, 'Valor obrigatório'),
  data_vencimento: z.string().min(1, 'Data obrigatória'),
  data_pagamento: z.string().optional(),
  status: z.enum(['pendente', 'pago', 'atrasado', 'cancelado']),
  categoria: z.string().optional(),
  paciente_id: z.string().optional(),
  observacoes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface LancamentoDialogProps {
  open: boolean
  onClose: () => void
  lancamento?: any
  pacientes: any[]
  onSaved: (l: any) => void
}

const CATEGORIAS_RECEITA = ['Mensalidade', 'Sessão avulsa', 'Pacote', 'Avaliação', 'Material', 'Outros']
const CATEGORIAS_DESPESA = ['Aluguel', 'Folha de pagamento', 'Equipamentos', 'Material', 'Marketing', 'Impostos', 'Outros']

export function LancamentoDialog({ open, onClose, lancamento, pacientes, onSaved }: LancamentoDialogProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = !!lancamento

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { tipo: 'receita', status: 'pendente' },
  })

  const tipo = watch('tipo')

  useEffect(() => {
    if (lancamento) {
      reset({
        tipo: lancamento.tipo,
        descricao: lancamento.descricao ?? '',
        valor: String(lancamento.valor ?? ''),
        data_vencimento: lancamento.data_vencimento?.slice(0, 10) ?? '',
        data_pagamento: lancamento.data_pagamento?.slice(0, 10) ?? '',
        status: lancamento.status ?? 'pendente',
        categoria: lancamento.categoria ?? '',
        paciente_id: lancamento.paciente_id ?? '',
        observacoes: lancamento.observacoes ?? '',
      })
    } else {
      reset({ tipo: 'receita', status: 'pendente' })
    }
  }, [lancamento, reset])

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...data,
        valor: parseFloat(data.valor.replace(',', '.')),
        paciente_id: data.paciente_id || null,
        data_pagamento: data.data_pagamento || null,
      }

      const method = isEdit ? 'PATCH' : 'POST'
      const body = isEdit ? { id: lancamento.id, ...payload } : payload

      const res = await fetch('/api/financeiro', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao salvar')
      onSaved(json)
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const categorias = tipo === 'receita' ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar lançamento' : 'Novo lançamento'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo <span className="text-destructive">*</span></Label>
              <Select onValueChange={v => setValue('tipo', v as 'receita' | 'despesa')} defaultValue={lancamento?.tipo ?? 'receita'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="receita">Receita</SelectItem>
                  <SelectItem value="despesa">Despesa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status <span className="text-destructive">*</span></Label>
              <Select onValueChange={v => setValue('status', v as any)} defaultValue={lancamento?.status ?? 'pendente'}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="pago">Pago</SelectItem>
                  <SelectItem value="atrasado">Atrasado</SelectItem>
                  <SelectItem value="cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Descrição <span className="text-destructive">*</span></Label>
            <Input {...register('descricao')} placeholder="Ex: Mensalidade Maio – João Silva" />
            {errors.descricao && <p className="text-xs text-destructive">{errors.descricao.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Valor (R$) <span className="text-destructive">*</span></Label>
              <Input {...register('valor')} placeholder="0,00" />
              {errors.valor && <p className="text-xs text-destructive">{errors.valor.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Categoria</Label>
              <Select onValueChange={v => setValue('categoria', v)} defaultValue={lancamento?.categoria ?? ''}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar..." />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Vencimento <span className="text-destructive">*</span></Label>
              <Input type="date" {...register('data_vencimento')} />
              {errors.data_vencimento && <p className="text-xs text-destructive">{errors.data_vencimento.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Data pagamento</Label>
              <Input type="date" {...register('data_pagamento')} />
            </div>
          </div>

          {tipo === 'receita' && (
            <div className="space-y-1.5">
              <Label>Paciente (opcional)</Label>
              <Select onValueChange={v => setValue('paciente_id', v === '__none__' ? '' : v)} defaultValue={lancamento?.paciente_id ?? ''}>
                <SelectTrigger>
                  <SelectValue placeholder="Vincular paciente..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Sem paciente</SelectItem>
                  {pacientes.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea rows={2} {...register('observacoes')} placeholder="Notas adicionais..." />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : isEdit ? 'Salvar' : 'Criar lançamento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
