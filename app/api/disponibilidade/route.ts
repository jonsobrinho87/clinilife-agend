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
  const data = searchParams.get('data')           // ISO date YYYY-MM-DD
  const professorId = searchParams.get('professor_id')
  const aparelhoId = searchParams.get('aparelho_id')
  const duracao = Number(searchParams.get('duracao') ?? 30)

  if (!data) return NextResponse.json({ error: 'data required' }, { status: 400 })

  const inicio = `${data}T00:00:00`
  const fim = `${data}T23:59:59`

  // Get existing appointments for that day
  let query = (supabase as any)
    .from('agendamentos')
    .select('data_hora_inicio, data_hora_fim, professor_id, aparelho_id, status')
    .eq('clinica_id', u.clinica_id)
    .gte('data_hora_inicio', inicio)
    .lte('data_hora_inicio', fim)
    .not('status', 'in', '("cancelado","remarcado","falta")')

  if (professorId) query = query.eq('professor_id', professorId)
  if (aparelhoId) query = query.eq('aparelho_id', aparelhoId)

  const { data: agendamentos, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Generate available slots from 07:00 to 20:00 in intervals of duracao
  const slots: { inicio: string; fim: string; disponivel: boolean }[] = []
  const startHour = 7
  const endHour = 20

  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += duracao) {
      const slotInicio = new Date(`${data}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`)
      const slotFim = new Date(slotInicio.getTime() + duracao * 60000)

      if (slotFim.getHours() > endHour) break

      const conflito = (agendamentos ?? []).some((ag: any) => {
        const agInicio = new Date(ag.data_hora_inicio)
        const agFim = new Date(ag.data_hora_fim)
        return slotInicio < agFim && slotFim > agInicio
      })

      slots.push({
        inicio: slotInicio.toISOString(),
        fim: slotFim.toISOString(),
        disponivel: !conflito,
      })
    }
  }

  return NextResponse.json({ slots, agendamentos })
}
