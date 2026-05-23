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
  inicio: z.string().min(1, 'Início obrigatório'),
  fim: z.string().min(1, 'Fim obrigatório'),
  motivo: z.string().optional(),
})
type FormData = z.infer<typeof schema>

interface BloqueioDialogProps {
  open: boolean
  onClose: () => void
  aparelhoId: string
  clinicaId: string
  aparelhoNome: string
}

export function BloqueioDialog({ open, onClose, aparelhoId, clinicaId, aparelhoNome }: BloqueioDialogProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setSaving(true)
    setError('')
    const supabase = createClient() as any

    const { error: err } = await supabase.from('bloqueios_aparelho').insert({
      aparelho_id: aparelhoId,
      clinica_id: clinicaId,
      inicio: new Date(data.inicio).toISOString(),
      fim: new Date(data.fim).toISOString(),
      motivo: data.motivo || null,
    })

    if (err) {
      setError(err.message)
      setSaving(false)
      return
    }

    setSuccess(true)
    setSaving(false)
    setTimeout(() => {
      setSuccess(false)
      reset()
      onClose()
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { reset(); onClose() } }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Bloquear Aparelho — {aparelhoNome}</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center">
            <p className="text-emerald-400 font-semibold">Bloqueio registrado com sucesso!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Início <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" {...register('inicio')} />
                {errors.inicio && <p className="text-xs text-destructive">{errors.inicio.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Fim <span className="text-destructive">*</span></Label>
                <Input type="datetime-local" {...register('fim')} />
                {errors.fim && <p className="text-xs text-destructive">{errors.fim.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Motivo</Label>
              <Textarea rows={2} placeholder="Ex: Manutenção preventiva, revisão técnica..." {...register('motivo')} />
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
              <Button type="submit" disabled={saving} className="bg-amber-500 hover:bg-amber-600 text-black">
                {saving ? 'Salvando...' : 'Confirmar Bloqueio'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
