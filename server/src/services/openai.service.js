const OpenAI = require('openai')
const fs = require('fs')

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

async function transcribeAudio(filePath) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is missing')
  }

  if (!fs.existsSync(filePath)) {
    throw new Error(`Audio file does not exist: ${filePath}`)
  }

  const audioFile = fs.createReadStream(filePath)

  const transcription = await client.audio.transcriptions.create({
    file: audioFile,
    model:
      process.env.OPENAI_STT_MODEL ||
      'gpt-4o-mini-transcribe',
  })

  return transcription.text || ''
}

async function generateConversationResponse(messages) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is missing')
  }

  const response = await client.responses.create({
    model:
      process.env.OPENAI_MODEL ||
      'gpt-4o-mini',
    input: messages,
  })

  return response.output_text || ''
}

async function generateSpeech(text) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is missing')
  }

  const response = await client.audio.speech.create({
    model:
      process.env.OPENAI_TTS_MODEL ||
      'gpt-4o-mini-tts',
    voice: 'alloy',
    input: text,
    response_format: 'mp3',
  })

  return Buffer.from(await response.arrayBuffer())
}

module.exports = {
  transcribeAudio,
  generateConversationResponse,
  generateSpeech,
}