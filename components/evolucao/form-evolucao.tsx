'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Mic, MicOff, Sparkles, Save, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const EXERCICIOS_SUGERIDOS = [
  'Footwork', 'Hundred', 'Roll up', 'Leg circles', 'Rolling like a ball',
  'Single leg stretch', 'Double leg stretch', 'Spine stretch', 'Rocker',
  'Corkscrew', 'Saw', 'Swan dive', 'Single leg kick', 'Double leg kick',
  'Neck pull', 'Side kick', 'Teaser', 'Hip circles', 'Swimming', 'Leg pull front',
  'Leg pull back', 'Kneeling side kicks', 'Boomerang', 'Seal', 'Mermaid',
  'Short box', 'Long stretch', 'Down stretch', 'Up stretch', 'Elephant',
]

interface FormEvolucaoProps {
  agendamento: any
  existingEvolucao?: any
}

function EvaSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const color = value <= 2 ? 'text-emerald-400' : value <= 5 ? 'text-amber-400' : 'text-red-400'
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Label className="text-sm">{label}</Label>
        <span className={cn('text-lg font-bold tabular-nums', color)}>{value}/10</span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={0}
          max={10}
          value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${value <= 2 ? '#10b981' : value <= 5 ? '#f59e0b' : '#ef4444'} 0%, ${value <= 2 ? '#10b981' : value <= 5 ? '#f59e0b' : '#ef4444'} ${value * 10}%, #27272a ${value * 10}%, #27272a 100%)`
          }}
        />
        <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
          <span>Sem dor</span>
          <span>Moderada</span>
          <span>Insuportável</span>
        </div>
      </div>
    </div>
  )
}

export function FormEvolucao({ agendamento, existingEvolucao }: FormEvolucaoProps) {
  const router = useRouter()
  const [dorAntes, setDorAntes] = useState<number>(existingEvolucao?.dor_antes ?? 0)
  const [dorDepois, setDorDepois] = useState<number>(existingEvolucao?.dor_depois ?? 0)
  const [exercicios, setExercicios] = useState<string[]>(existingEvolucao?.exercicios ?? [])
  const [observacoes, setObservacoes] = useState(existingEvolucao?.observacoes ?? '')
  const [iaResumo, setIaResumo] = useState(existingEvolucao?.ia_resumo ?? '')
  const [intensidade, setIntensidade] = useState<'leve' | 'moderada' | 'intensa'>(existingEvolucao?.intensidade ?? 'moderada')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [generatingAI, setGeneratingAI] = useState(false)
  const [error, setError] = useState('')
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<any>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function toggleExercicio(ex: string) {
    setExercicios(prev =>
      prev.includes(ex) ? prev.filter(e => e !== ex) : [...prev, ex]
    )
  }

  function startDictation() {
    const SpeechRecognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('Reconhecimento de voz não suportado neste navegador.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'pt-BR'
    recognition.continuous = true
    recognition.interimResults = false
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join(' ')
      setObservacoes((prev: string) => (prev ? prev + ' ' + transcript : transcript))
    }
    recognition.onerror = () => { setIsListening(false) }
    recognition.onend = () => { setIsListening(false) }
    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }

  function stopDictation() {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  async function generateAISummary() {
    setGeneratingAI(true)
    setError('')
    try {
      const prompt = `Paciente: ${agendamento.pacientes?.nome}. Sessão de Pilates/Fisioterapia. Dor antes: ${dorAntes}/10, depois: ${dorDepois}/10. Intensidade: ${intensidade}. Exercícios: ${exercicios.join(', ') || 'não informado'}. Observações: ${observacoes || 'nenhuma'}. Escreva um resumo clínico conciso em português (2-3 frases) para prontuário.`

      const res = await fetch('/api/ia/resumo-evolucao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (res.ok) {
        const json = await res.json()
        setIaResumo(json.resumo)
      } else {
        // Fallback: local generation
        const melhora = dorAntes - dorDepois
        const tendencia = melhora > 0 ? `com redução de ${melhora} pontos na escala de dor` : melhora < 0 ? `com aumento de ${Math.abs(melhora)} pontos na escala de dor` : 'sem alteração na escala de dor'
        setIaResumo(`Sessão de ${intensidade} intensidade realizada com ${agendamento.pacientes?.nome ?? 'paciente'}. Executados ${exercicios.length} exercícios, ${tendencia} (EVA: ${dorAntes}→${dorDepois}). ${observacoes ? observacoes.split('.')[0] + '.' : ''}`)
      }
    } catch {
      setIaResumo(`Sessão de ${intensidade} intensidade. EVA: ${dorAntes}→${dorDepois}. Exercícios: ${exercicios.slice(0, 3).join(', ')}.`)
    } finally {
      setGeneratingAI(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      const payload = {
        agendamento_id: agendamento.id,
        paciente_id: agendamento.paciente_id,
        professor_id: agendamento.professor_id,
        dor_antes: dorAntes,
        dor_depois: dorDepois,
        exercicios,
        observacoes,
        ia_resumo: iaResumo,
        intensidade,
      }

      const method = existingEvolucao ? 'PATCH' : 'POST'
      const body = existingEvolucao ? { id: existingEvolucao.id, ...payload } : payload

      const res = await fetch('/api/evolucoes', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Erro ao salvar')
      setSaved(true)
      setTimeout(() => router.push(`/pacientes/${agendamento.paciente_id}`), 1200)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <CheckCircle className="w-12 h-12 text-emerald-400" />
        <p className="text-lg font-semibold">Evolução registrada!</p>
        <p className="text-sm text-muted-foreground">Redirecionando para o prontuário...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Intensidade */}
      <div className="space-y-2">
        <Label>Intensidade da sessão</Label>
        <div className="flex gap-2">
          {(['leve', 'moderada', 'intensa'] as const).map(v => (
            <button
              key={v}
              onClick={() => setIntensidade(v)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all',
                intensidade === v
                  ? v === 'leve' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : v === 'moderada' ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-red-500/20 border-red-500 text-red-300'
                  : 'border-border text-muted-foreground hover:border-muted-foreground'
              )}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* EVA Scales */}
      <div className="space-y-4 p-4 rounded-xl bg-muted/20 border border-border">
        <h3 className="text-sm font-semibold">Escala de Dor (EVA)</h3>
        <EvaSlider label="Antes da sessão" value={dorAntes} onChange={setDorAntes} />
        <EvaSlider label="Após a sessão" value={dorDepois} onChange={setDorDepois} />
        {dorAntes > dorDepois && (
          <p className="text-xs text-emerald-400 font-medium">
            ↓ Melhora de {dorAntes - dorDepois} ponto{dorAntes - dorDepois > 1 ? 's' : ''} na dor
          </p>
        )}
      </div>

      {/* Exercícios */}
      <div className="space-y-3">
        <Label>Exercícios realizados</Label>
        <div className="flex flex-wrap gap-1.5">
          {EXERCICIOS_SUGERIDOS.map(ex => (
            <button
              key={ex}
              onClick={() => toggleExercicio(ex)}
              className={cn(
                'text-xs px-2 py-0.5 rounded-full border transition-all',
                exercicios.includes(ex)
                  ? 'bg-primary/20 border-primary text-primary'
                  : 'border-border text-muted-foreground hover:border-muted-foreground'
              )}
            >
              {ex}
            </button>
          ))}
        </div>
        {exercicios.length > 0 && (
          <p className="text-xs text-muted-foreground">{exercicios.length} exercício{exercicios.length > 1 ? 's' : ''} selecionado{exercicios.length > 1 ? 's' : ''}</p>
        )}
      </div>

      {/* Observações */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Observações clínicas</Label>
          <button
            onClick={isListening ? stopDictation : startDictation}
            className={cn(
              'flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors',
              isListening
                ? 'bg-red-500/20 text-red-400 animate-pulse'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
            {isListening ? 'Parar ditado' : 'Ditar'}
          </button>
        </div>
        <Textarea
          ref={textareaRef}
          rows={4}
          value={observacoes}
          onChange={e => setObservacoes(e.target.value)}
          placeholder="Descreva a evolução clínica, intercorrências, resposta do paciente..."
        />
      </div>

      {/* AI Summary */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Resumo IA para prontuário</Label>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={generateAISummary}
            disabled={generatingAI}
          >
            <Sparkles className="w-3 h-3" />
            {generatingAI ? 'Gerando...' : 'Gerar resumo'}
          </Button>
        </div>
        <Textarea
          rows={3}
          value={iaResumo}
          onChange={e => setIaResumo(e.target.value)}
          placeholder="O resumo será gerado automaticamente pela IA, ou você pode escrever manualmente..."
          className="bg-primary/5 border-primary/20"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
      )}

      <Button onClick={handleSave} disabled={saving} className="w-full">
        <Save className="w-4 h-4 mr-2" />
        {saving ? 'Salvando evolução...' : 'Salvar evolução'}
      </Button>
    </div>
  )
}
