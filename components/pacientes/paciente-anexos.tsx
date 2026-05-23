'use client'

import { useState, useRef } from 'react'
import { Paperclip, Upload, FileText, Image, FileX } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

interface PacienteAnexosProps {
  anexos: any[]
  pacienteId: string
  clinicaId: string
}

const TIPO_ICON: Record<string, typeof FileText> = {
  exame: FileText,
  laudo: FileText,
  receita: FileText,
  foto: Image,
  outro: Paperclip,
}

const TIPO_LABEL: Record<string, string> = {
  exame: 'Exame',
  laudo: 'Laudo',
  receita: 'Receita',
  foto: 'Foto',
  outro: 'Outro',
}

export function PacienteAnexos({ anexos, pacienteId, clinicaId }: PacienteAnexosProps) {
  const [uploading, setUploading] = useState(false)
  const [localAnexos, setLocalAnexos] = useState(anexos)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)

    const supabaseRaw = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = supabaseRaw as any
    const { data: { user } } = await supabaseRaw.auth.getUser()

    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()
      const path = `${clinicaId}/${pacienteId}/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('anexos-clinicos')
        .upload(path, file)

      if (upErr) continue

      const { data: urlData } = supabase.storage.from('anexos-clinicos').getPublicUrl(path)
      const isImage = file.type.startsWith('image/')
      const tipo = isImage ? 'foto' : 'exame'

      const { data: novoAnexo } = await supabase.from('anexos').insert({
        clinica_id: clinicaId,
        paciente_id: pacienteId,
        tipo,
        nome: file.name,
        url: urlData.publicUrl,
        tamanho_bytes: file.size,
        mime_type: file.type,
        criado_por: user?.id,
      }).select().single()

      if (novoAnexo) {
        setLocalAnexos(prev => [novoAnexo as any, ...prev])
      }
    }

    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="space-y-4">
      {/* Upload area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
      >
        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm font-medium">{uploading ? 'Enviando...' : 'Clique para enviar arquivos'}</p>
        <p className="text-xs text-muted-foreground mt-1">PDF, imagens, documentos — até 10MB</p>
        <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleUpload} />
      </div>

      {/* List */}
      {localAnexos.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <FileX className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Nenhum anexo enviado ainda</p>
        </div>
      ) : (
        <div className="space-y-2">
          {localAnexos.map((a: any) => {
            const Icon = TIPO_ICON[a.tipo] ?? Paperclip
            return (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(a.criado_em)}
                    {a.tamanho_bytes && ` · ${(a.tamanho_bytes / 1024).toFixed(0)} KB`}
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">{TIPO_LABEL[a.tipo]}</Badge>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
