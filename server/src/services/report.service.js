const {
  generateConversationResponse,
} = require('./openai.service')

async function generateReport(session) {
  const prompt = `
You are generating a concise health screening report from an AI intake
conversation.

This is NOT a medical diagnosis.

Use only information explicitly provided by the user.

Return ONLY valid JSON:

{
  "patientName": null,
  "mainConcern": null,
  "keySymptoms": [],
  "duration": null,
  "severity": null,
  "relatedSymptoms": [],
  "followUp": [],
  "summary": "",
  "screeningStatus": "complete"
}

Rules:
- Never invent missing information.
- Use null or [] when information was not provided.
- If the call ended early, set screeningStatus to "incomplete".
- summary should clearly explain how much information was collected.
- followUp should contain reasonable points that may warrant professional
  follow-up based only on what was discussed.
- Do not diagnose the patient.

Collected information:
${JSON.stringify(session.collected, null, 2)}

Conversation:
${JSON.stringify(session.messages, null, 2)}
`

  const result = await generateConversationResponse([
    {
      role: 'user',
      content: prompt,
    },
  ])

  try {
    return JSON.parse(result)
  } catch (error) {
    const match = result.match(/\{[\s\S]*\}/)

    if (match) {
      return JSON.parse(match[0])
    }

    return {
      patientName: session.collected.name || null,
      mainConcern: session.collected.mainConcern || null,
      keySymptoms: session.collected.symptoms || [],
      duration: session.collected.duration || null,
      severity: session.collected.severity || null,
      relatedSymptoms: session.collected.relatedSymptoms || [],
      followUp: [],
      summary: 'The screening ended before a complete report could be generated.',
      screeningStatus: 'incomplete',
    }
  }
}

module.exports = {
  generateReport,
}