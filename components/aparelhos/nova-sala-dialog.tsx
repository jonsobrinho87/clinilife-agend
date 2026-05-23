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
import { Textarea } from '@/components/ui/textarea'

const schema = z.object({
  nome: z.string().min(2, 'Nome obrigatório'),
  descricao: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface NovaSalaDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (sala: any) => void
  clinicaId: string
}

export function NovaSalaDialog({ open, onClose, onCreated, clinicaId }: NovaSalaDialogProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    const supabase = createClient() as any

    const { data: nova, error: err } = await supabase.from('salas').insert({
      clinica_id: clinicaId,
      nome: data.nome,
      descricao: data.descricao || null,
      ativa: true,
    }).select().single()

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    reset()
    onCreated(nova)
    setSaving(false)
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose() }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Nova Sala</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nome da Sala <span className="text-destructive">*</span></Label>
            <Input placeholder="Ex: Sala 1 — Pilates" {...register('nome')} />
            {errors.nome && <p className="text-xs text-destructive">{errors.nome.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Textarea rows={2} placeholder="Descrição opcional..." {...register('descricao')} />
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Criando...' : 'Criar Sala'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
