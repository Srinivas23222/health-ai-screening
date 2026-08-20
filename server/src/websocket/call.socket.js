const {
  getAIResponse,
} = require('../services/conversation.service')

const {
  generateSpeech,
} = require('../services/openai.service')

const {
  generateReport,
} = require('../services/report.service')

function createSession() {
  return {
    startedAt: new Date().toISOString(),

    messages: [],

    collected: {
      name: null,
      mainConcern: null,
      symptoms: [],
      duration: null,
      severity: null,
      relatedSymptoms: [],
    },

    screeningComplete: false,
  }
}

function send(ws, data) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(data))
  }
}

async function sendAIResponse(ws, session, text) {
  session.messages.push({
    role: 'assistant',
    content: text,
  })

  send(ws, {
    type: 'AI_TEXT',
    text,
  })

  try {
    const audioBuffer = await generateSpeech(text)

    send(ws, {
      type: 'AI_AUDIO',
      audio: audioBuffer.toString('base64'),
      mimeType: 'audio/mpeg',
    })
  } catch (error) {
    console.error('TTS error:', error)

    send(ws, {
      type: 'TTS_ERROR',
      message: 'Audio playback is temporarily unavailable.',
    })
  }
}

function setupCallSocket(wss) {
  wss.on('connection', ws => {
    console.log('WebSocket client connected')

    const session = createSession()

    send(ws, {
      type: 'CONNECTED',
    })

    ws.on('message', async rawMessage => {
      try {
        const message = JSON.parse(rawMessage.toString())

        if (message.type === 'START_CALL') {
          const greeting =
            'Hello! I’m your health screening assistant. I’ll ask you a few questions about how you are feeling. May I know your name?'

          await sendAIResponse(ws, session, greeting)

          return
        }

        if (message.type === 'USER_TEXT') {
          const userText = String(message.text || '').trim()

          if (!userText) {
            await sendAIResponse(
              ws,
              session,
              'I didn’t quite catch that. Could you please say that again?',
            )

            return
          }

          session.messages.push({
            role: 'user',
            content: userText,
          })

          send(ws, {
            type: 'USER_TEXT_CONFIRMED',
            text: userText,
          })

          const aiResult = await getAIResponse(session)

          session.collected = aiResult.collected
          session.screeningComplete = aiResult.screeningComplete

          await sendAIResponse(
            ws,
            session,
            aiResult.response,
          )

          if (aiResult.screeningComplete) {
            send(ws, {
              type: 'SCREENING_COMPLETE',
            })
          }

          return
        }

        if (message.type === 'END_CALL') {
          send(ws, {
            type: 'REPORT_GENERATING',
          })

          const report = await generateReport(session)

          send(ws, {
            type: 'REPORT',
            report,
          })

          return
        }

        send(ws, {
          type: 'ERROR',
          message: 'Unknown message type',
        })
      } catch (error) {
        console.error('WebSocket processing error:', error)

        send(ws, {
          type: 'ERROR',
          message:
            'Something went wrong while processing your request. Please try again.',
        })
      }
    })

    ws.on('close', () => {
      console.log('WebSocket client disconnected')
    })

    ws.on('error', error => {
      console.error('WebSocket error:', error)
    })
  })
}

module.exports = setupCallSocket