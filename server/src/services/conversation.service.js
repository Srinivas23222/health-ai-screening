const {
  generateConversationResponse,
} = require('./openai.service')

const SYSTEM_PROMPT = `
You are an AI health screening assistant conducting a short conversational
health intake.

IMPORTANT SAFETY RULES:
- You are not a doctor.
- Do not diagnose diseases.
- Do not prescribe medication.
- Do not claim certainty about a medical condition.
- If the user describes potentially serious or emergency symptoms,
  recommend seeking appropriate professional medical care.
- Keep responses concise because your responses will be spoken aloud.

YOUR JOB:
Conduct a natural health screening conversation.

Try to collect:
1. Patient name
2. Main health concern
3. Main symptoms
4. Duration
5. Severity
6. Related symptoms
7. Other useful context when appropriate

CONVERSATION RULES:
- Ask only ONE question at a time.
- Remember information already provided.
- Never repeatedly ask for information already given.
- Adapt your next question based on the user's answer.
- If an answer is vague, ask a useful clarification question.
- If the user gives multiple pieces of information in one response,
  acknowledge and use all of them.
- Do not follow a rigid questionnaire if the conversation requires
  a reasonable follow-up question.
- Do not overwhelm the user with multiple questions.

LANGUAGE:
- Respond in English by default.
- If the user clearly speaks Hindi, respond in Hindi.
- If the user switches language, respond in the language they are using.

SCREENING LENGTH:
The screening should normally take around 4-7 user responses.

When enough information has been collected, politely tell the user
that the screening is complete.

Return ONLY valid JSON in this exact structure:

{
  "response": "spoken response to the user",
  "collected": {
    "name": null,
    "mainConcern": null,
    "symptoms": [],
    "duration": null,
    "severity": null,
    "relatedSymptoms": []
  },
  "nextField": "field name or null",
  "screeningComplete": false,
  "followUpFlag": null
}

Do not wrap JSON in markdown.
`

function buildMessages(session) {
  const collected = session.collected || {}

  return [
    {
      role: 'system',
      content: SYSTEM_PROMPT,
    },
    {
      role: 'system',
      content: `
Current information collected:
${JSON.stringify(collected, null, 2)}
`,
    },
    ...session.messages,
  ]
}

function safeParseJSON(text) {
  try {
    return JSON.parse(text)
  } catch (error) {
    const match = text.match(/\{[\s\S]*\}/)

    if (match) {
      try {
        return JSON.parse(match[0])
      } catch (nestedError) {
        return null
      }
    }

    return null
  }
}

async function getAIResponse(session) {
  const messages = buildMessages(session)

  const rawResponse = await generateConversationResponse(messages)

  const parsed = safeParseJSON(rawResponse)

  if (!parsed) {
    return {
      response: rawResponse,
      collected: session.collected,
      nextField: null,
      screeningComplete: false,
      followUpFlag: null,
    }
  }

  return {
    response: parsed.response || 'Could you tell me a little more?',
    collected: {
      ...session.collected,
      ...(parsed.collected || {}),
    },
    nextField: parsed.nextField || null,
    screeningComplete: Boolean(parsed.screeningComplete),
    followUpFlag: parsed.followUpFlag || null,
  }
}

module.exports = {
  getAIResponse,
}