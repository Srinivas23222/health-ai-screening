import { useRef, useState } from 'react'

function VoiceRecorder({
  onRecordingComplete,
  disabled,
}) {
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])

  const [recording, setRecording] = useState(false)
  const [error, setError] = useState('')

  async function startRecording() {
    try {
      setError('')

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
        })

      streamRef.current = stream

      const mediaRecorder =
        new MediaRecorder(stream)

      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(
          chunksRef.current,
          {
            type: 'audio/webm',
          },
        )

        stream
          .getTracks()
          .forEach(track => track.stop())

        onRecordingComplete(blob)
      }

      mediaRecorder.start()

      setRecording(true)
    } catch (err) {
      console.error(err)

      setError(
        'Microphone access is required. Please allow microphone permission.',
      )
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current

    if (
      recorder &&
      recorder.state !== 'inactive'
    ) {
      recorder.stop()
      setRecording(false)
    }
  }

  return (
    <div className="recorder">
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {!recording ? (
        <button
          className="record-button"
          onClick={startRecording}
          disabled={disabled}
        >
          🎙 Hold to Speak
        </button>
      ) : (
        <button
          className="stop-recording-button"
          onClick={stopRecording}
        >
          ⏹ Stop Recording
        </button>
      )}

      {recording && (
        <div className="recording-indicator">
          ● Listening...
        </div>
      )}
    </div>
  )
}

export default VoiceRecorder