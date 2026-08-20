import {
  useEffect,
  useRef,
  useState,
} from 'react'

import Conversation from './Conversation'
import VoiceRecorder from './VoiceRecorder'
import { createSocket } from '../services/websocket'
import { transcribeAudio } from '../services/api'

function CallScreen({ onEnd }) {
  const socketRef = useRef(null)

  const [messages, setMessages] = useState([])
  const [status, setStatus] = useState(
    'Connecting...',
  )
  const [processing, setProcessing] =
    useState(false)

  useEffect(() => {
    const socket = createSocket()

    socketRef.current = socket

    socket.onopen = () => {
      setStatus('Connected')

      socket.send(
        JSON.stringify({
          type: 'START_CALL',
        }),
      )
    }

    socket.onmessage = event => {
      const data = JSON.parse(event.data)

      handleSocketMessage(data)
    }

    socket.onerror = () => {
      setStatus('Connection error')
    }

    socket.onclose = () => {
      setStatus('Disconnected')
    }

    return () => {
      socket.close()
    }
  }, [])

  function handleSocketMessage(data) {
    if (data.type === 'AI_TEXT') {
      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: data.text,
        },
      ])

      setProcessing(false)
    }

    if (data.type === 'USER_TEXT_CONFIRMED') {
      setMessages(previous => [
        ...previous,
        {
          role: 'user',
          content: data.text,
        },
      ])
    }

    if (data.type === 'AI_AUDIO') {
      playAudio(
        data.audio,
        data.mimeType,
      )
    }

    if (data.type === 'TTS_ERROR') {
      console.warn(data.message)
    }

    if (data.type === 'REPORT_GENERATING') {
      setProcessing(true)
    }

    if (data.type === 'REPORT') {
      setProcessing(false)

      onEnd(data.report)
    }

    if (data.type === 'ERROR') {
      setProcessing(false)
      setStatus(data.message)
    }
  }

  function playAudio(base64Audio, mimeType) {
    try {
      const binaryString =
        window.atob(base64Audio)

      const bytes = new Uint8Array(
        binaryString.length,
      )

      for (
        let index = 0;
        index < binaryString.length;
        index += 1
      ) {
        bytes[index] =
          binaryString.charCodeAt(index)
      }

      const blob = new Blob([bytes], {
        type: mimeType,
      })

      const audioUrl =
        URL.createObjectURL(blob)

      const audio = new Audio(audioUrl)

      audio.play().catch(error => {
        console.error(
          'Audio playback failed:',
          error,
        )
      })

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl)
      }
    } catch (error) {
      console.error(
        'Unable to play AI audio:',
        error,
      )
    }
  }

  async function handleRecording(blob) {
    try {
      setProcessing(true)
      setStatus('Transcribing...')

      const result =
        await transcribeAudio(blob)

      const text =
        result.text?.trim() || ''

      if (!text) {
        setStatus(
          'I could not understand the recording.',
        )

        setProcessing(false)

        return
      }

      setStatus('AI is thinking...')

      socketRef.current?.send(
        JSON.stringify({
          type: 'USER_TEXT',
          text,
        }),
      )
    } catch (error) {
      console.error(error)

      setProcessing(false)

      setStatus(
        'Unable to process your voice. Please try again.',
      )
    }
  }

  function handleEndCall() {
    setProcessing(true)
    setStatus('Generating report...')

    socketRef.current?.send(
      JSON.stringify({
        type: 'END_CALL',
      }),
    )
  }

  return (
    <div className="screen call-screen">
      <div className="call-card">
        <header className="call-header">
          <div>
            <h1>AI Health Screening</h1>
            <span>{status}</span>
          </div>

          <div className="online-dot">
            ●
          </div>
        </header>

        <Conversation
          messages={messages}
        />

        <div className="call-controls">
          {processing ? (
            <div className="processing">
              Processing...
            </div>
          ) : (
            <VoiceRecorder
              onRecordingComplete={
                handleRecording
              }
              disabled={processing}
            />
          )}

          <button
            className="end-button"
            onClick={handleEndCall}
            disabled={processing}
          >
            End Call
          </button>
        </div>
      </div>
    </div>
  )
}

export default CallScreen