import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil !== 'administrador') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id, ...updates } = await request.json()
  const sb = supabase as any

  const { data, error } = await sb
    .from('usuarios')
    .update(updates)
    .eq('id', id)
    .eq('clinica_id', u.clinica_id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
