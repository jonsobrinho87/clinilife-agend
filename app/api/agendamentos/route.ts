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
  const inicio = searchParams.get('inicio')
  const fim = searchParams.get('fim')
  const professorId = searchParams.get('professor_id')
  const aparelhoId = searchParams.get('aparelho_id')
  const status = searchParams.get('status')

  const sb = supabase as any
  let query = sb
    .from('agendamentos')
    .select('*, pacientes(id, nome, foto_url), usuarios!professor_id(id, nome), aparelhos(id, nome, tipo)')
    .eq('clinica_id', u.clinica_id)
    .order('data_hora_inicio')

  if (inicio) query = query.gte('data_hora_inicio', inicio)
  if (fim) query = query.lte('data_hora_inicio', fim)
  if (professorId) query = query.eq('professor_id', professorId)
  if (aparelhoId) query = query.eq('aparelho_id', aparelhoId)
  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const sb = supabase as any

  // Check conflicts
  const { data: conflito } = await sb
    .from('agendamentos')
    .select('id')
    .eq('clinica_id', u.clinica_id)
    .eq('aparelho_id', body.aparelho_id)
    .not('status', 'in', '("cancelado","remarcado","falta")')
    .lte('data_hora_inicio', body.data_hora_fim)
    .gte('data_hora_fim', body.data_hora_inicio)
    .limit(1)

  if (conflito?.length > 0) {
    return NextResponse.json({ error: 'Conflito de horário neste aparelho' }, { status: 409 })
  }

  const { data, error } = await sb
    .from('agendamentos')
    .insert({ ...body, clinica_id: u.clinica_id, status: body.status ?? 'agendado' })
    .select('*, pacientes(id, nome, foto_url), usuarios!professor_id(id, nome), aparelhos(id, nome, tipo)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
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
    .from('agendamentos')
    .update(updates)
    .eq('id', id)
    .eq('clinica_id', u.clinica_id)
    .select('*, pacientes(id, nome, foto_url), usuarios!professor_id(id, nome), aparelhos(id, nome, tipo)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = request.nextUrl
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const sb = supabase as any
  const { error } = await sb
    .from('agendamentos')
    .update({ status: 'cancelado' })
    .eq('id', id)
    .eq('clinica_id', u.clinica_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
