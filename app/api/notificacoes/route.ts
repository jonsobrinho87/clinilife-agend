import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWhatsApp, buildConfirmationMessage, buildReminderMessage } from '@/lib/whatsapp'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id, perfil').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any
  if (u.perfil === 'paciente') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { tipo, agendamento_id } = await request.json()
  const sb = supabase as any

  const { data: ag } = await sb
    .from('agendamentos')
    .select('*, pacientes(nome, telefone), usuarios!professor_id(nome), aparelhos(nome)')
    .eq('id', agendamento_id)
    .eq('clinica_id', u.clinica_id)
    .single()

  if (!ag) return NextResponse.json({ error: 'Agendamento não encontrado' }, { status: 404 })

  const telefone = ag.pacientes?.telefone
  if (!telefone) return NextResponse.json({ error: 'Paciente sem telefone cadastrado' }, { status: 400 })

  const clinica = (await sb.from('clinicas').select('nome').eq('id', u.clinica_id).single())?.data

  const dataHora = new Date(ag.data_hora_inicio)
  const dateStr = dataHora.toLocaleDateString('pt-BR')
  const timeStr = dataHora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const clinicaNome = clinica?.nome ?? 'Clínica'
  const pacienteNome = ag.pacientes?.nome ?? 'Paciente'

  let message: string
  if (tipo === 'confirmacao') {
    message = buildConfirmationMessage({ patientName: pacienteNome, clinicName: clinicaNome, date: dateStr, time: timeStr })
  } else if (tipo === 'lembrete') {
    message = buildReminderMessage({ patientName: pacienteNome, clinicName: clinicaNome, date: dateStr, time: timeStr })
  } else {
    return NextResponse.json({ error: 'tipo inválido' }, { status: 400 })
  }

  const ok = await sendWhatsApp({ number: telefone, text: message })
  if (!ok) return NextResponse.json({ error: 'Falha ao enviar WhatsApp' }, { status: 500 })

  // Log notification
  await sb.from('notificacoes').insert({
    clinica_id: u.clinica_id,
    agendamento_id,
    tipo,
    canal: 'whatsapp',
    status: 'enviado',
  })

  return NextResponse.json({ ok: true })
}

// GET: list notifications
export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: usuario } = await supabase.from('usuarios').select('clinica_id').eq('id', user.id).single()
  if (!usuario) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const u = usuario as any

  const sb = supabase as any
  const { data, error } = await sb
    .from('notificacoes')
    .select('*')
    .eq('clinica_id', u.clinica_id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
