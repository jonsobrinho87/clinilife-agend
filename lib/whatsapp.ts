const BASE_URL = process.env.EVOLUTION_API_URL
const API_KEY = process.env.EVOLUTION_API_KEY
const INSTANCE = process.env.EVOLUTION_INSTANCE

interface SendTextParams {
  number: string
  text: string
}

export async function sendWhatsApp({ number, text }: SendTextParams) {
  if (!BASE_URL || !API_KEY || !INSTANCE) {
    console.warn('WhatsApp: Evolution API not configured')
    return null
  }

  const response = await fetch(`${BASE_URL}/message/sendText/${INSTANCE}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: API_KEY,
    },
    body: JSON.stringify({
      number,
      text,
      delay: 1000,
    }),
  })

  if (!response.ok) {
    console.error('WhatsApp send failed:', await response.text())
    return null
  }

  return response.json()
}

export function buildConfirmationMessage(params: {
  patientName: string
  date: string
  time: string
  clinicName: string
}) {
  return `Olá, ${params.patientName}! 👋\n\nSua sessão na *${params.clinicName}* está confirmada para *${params.date}* às *${params.time}*.\n\nAté lá! 😊`
}

export function buildReminderMessage(params: {
  patientName: string
  date: string
  time: string
  clinicName: string
}) {
  return `Olá, ${params.patientName}! ⏰\n\nLembrete: você tem sessão na *${params.clinicName}* amanhã, *${params.date}* às *${params.time}*.\n\nNos vemos em breve!`
}
