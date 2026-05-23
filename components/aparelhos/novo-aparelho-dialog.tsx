'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClient } from '@/lib/supabase/client'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  tipo: z.enum(['reformer', 'barrel', 'chair', 'cadillac', 'columpio', 'outro']),
  capacidade_max: z.coerce.number().min(1).max(20).default(1),
  observacoes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const TIPOS = [
  { value: 'reformer', label: 'Reformer' },
  { value: 'barrel', label: 'Barrel' },
  { value: 'chair', label: 'Chair' },
  { value: 'cadillac', label: 'Cadillac' },
  { value: 'columpio', label: 'Colúmpio' },
  { value: 'outro', label: 'Outro' },
]

interface NovoAparelhoDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (aparelho: any) => void
  clinicaId: string
  salaId: string
  salaNome: string
}

export function NovoAparelhoDialog({ open, onClose, onCreated, clinicaId, salaId, salaNome }: NovoAparelhoDialogProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { capacidade_max: 1 },
  })

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    const supabase = createClient() as any

    const { data: novo, error: err } = await supabase.from('aparelhos').insert({
      clinica_id: clinicaId,
      sala_id: salaId,
      nome: data.nome,
      tipo: data.tipo,
      capacidade_max: data.capacidade_max,
      observacoes: data.observacoes || null,
      ativo: true,
      em_manutencao: false,
    }).select().single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    reset()
    onCreated(novo)
    setSaving(false)
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose() }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo Aparelho — {salaNome}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome do Aparelho <span className="text-destructive">*</span></Label>
            <Input placeholder="Ex: Reformer A1" {...register('nome')} />
            {errors.nome && <p className="text-xs text-destructive">{errors.nome.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Tipo <span className="text-destructive">*</span></Label>
            <Select onValueChange={v => setValue('tipo', v as any)}>
              <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
              <SelectContent>
                {TIPOS.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.tipo && <p className="text-xs text-destructive">Tipo obrigatório</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Capacidade Máxima (pacientes simultâneos)</Label>
            <Input type="number" min={1} max={20} {...register('capacidade_max')} />
          </div>

          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea rows={2} placeholder="Informações adicionais..." {...register('observacoes')} />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Adicionar Aparelho'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
