const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

export async function transcribeAudio(audioBlob) {
  const formData = new FormData()

  formData.append(
    'audio',
    audioBlob,
    'recording.webm',
  )

  const response = await fetch(
    `${API_URL}/api/audio/transcribe`,
    {
      method: 'POST',
      body: formData,
    },
  )

  if (!response.ok) {
    throw new Error('Unable to transcribe audio')
  }

  return response.json()
}