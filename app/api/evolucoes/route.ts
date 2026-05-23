import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any

  const { searchParams } = request.nextUrl
  const pacienteId = searchParams.get('paciente_id')
  const agendamentoId = searchParams.get('agendamento_id')

  const sb = supabase as any
  let query = sb
    .from('evolucoes')
    .select('*, agendamentos(data_hora_inicio, paciente_id), usuarios!professor_id(nome)')
    .eq('clinica_id', u.clinica_id)
    .order('created_at', { ascending: false })

  if (pacienteId) query = query.eq('paciente_id', pacienteId)
  if (agendamentoId) query = query.eq('agendamento_id', agendamentoId)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil, nome').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const sb = supabase as any

  const { data, error } = await sb
    .from('evolucoes')
    .insert({
      ...body,
      clinica_id: u.clinica_id,
      usuario_id: user.id,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Mark appointment as 'presente'
  if (body.agendamento_id) {
    await sb.from('agendamentos')
      .update({ status: 'presente' })
      .eq('id', body.agendamento_id)
      .eq('clinica_id', u.clinica_id)
  }

  return NextResponse.json(data, { status: 201 })
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id, ...updates } = await request.json()
  const sb = supabase as any

  const { data, error } = await sb
    .from('evolucoes')
    .update(updates)
    .eq('id', id)
    .eq('clinica_id', u.clinica_id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
