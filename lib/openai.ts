import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const CLINICAL_SYSTEM_PROMPT = `Você é um assistente clínico especializado em fisioterapia e pilates clínico.
Seu objetivo é auxiliar fisioterapeutas na documentação e análise de evoluções de pacientes.
Seja preciso, objetivo e use terminologia fisioterapêutica adequada.
Responda sempre em português brasileiro.`
