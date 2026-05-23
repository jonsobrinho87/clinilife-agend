import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = request.nextUrl
  const tipo = searchParams.get('tipo')
  const status = searchParams.get('status')
  const inicio = searchParams.get('inicio')
  const fim = searchParams.get('fim')
  const pacienteId = searchParams.get('paciente_id')

  const sb = supabase as any
  let query = sb
    .from('lancamentos_financeiros')
    .select('*, pacientes(id, nome)')
    .eq('clinica_id', u.clinica_id)
    .order('data_vencimento', { ascending: false })

  if (tipo) query = query.eq('tipo', tipo)
  if (status) query = query.eq('status', status)
  if (pacienteId) query = query.eq('paciente_id', pacienteId)
  if (inicio) query = query.gte('data_vencimento', inicio)
  if (fim) query = query.lte('data_vencimento', fim)

  const { data, error } = await query.limit(200)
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

  const { data, error } = await sb
    .from('lancamentos_financeiros')
    .insert({ ...body, clinica_id: u.clinica_id })
    .select('*, pacientes(id, nome)')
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
    .from('lancamentos_financeiros')
    .update(updates)
    .eq('id', id)
    .eq('clinica_id', u.clinica_id)
    .select('*, pacientes(id, nome)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
