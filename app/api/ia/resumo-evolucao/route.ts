import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { prompt } = await request.json()

  // OpenAI integration — requires OPENAI_API_KEY env var
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'OPENAI_API_KEY not configured' }, { status: 503 })
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'Você é um assistente clínico especializado em fisioterapia e Pilates. Gere resumos concisos e profissionais para prontuário eletrônico em português.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 200,
        temperature: 0.3,
      }),
    })

    if (!res.ok) throw new Error('OpenAI error')
    const json = await res.json()
    const resumo = json.choices?.[0]?.message?.content?.trim() ?? ''
    return NextResponse.json({ resumo })
  } catch {
    return NextResponse.json({ error: 'Erro ao gerar resumo' }, { status: 500 })
  }
}
