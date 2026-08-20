import { useState } from 'react'

import StartScreen from './components/StartScreen'
import CallScreen from './components/CallScreen'
import HealthReport from './components/HealthReport'

function App() {
  const [screen, setScreen] =
    useState('start')

  const [report, setReport] =
    useState(null)

  function startCall() {
    setReport(null)
    setScreen('call')
  }

  function endCall(generatedReport) {
    setReport(generatedReport)
    setScreen('report')
  }

  function newCall() {
    setReport(null)
    setScreen('start')
  }

  if (screen === 'start') {
    return (
      <StartScreen
        onStart={startCall}
      />
    )
  }

  if (screen === 'call') {
    return (
      <CallScreen
        onEnd={endCall}
      />
    )
  }

  return (
    <HealthReport
      report={report}
      onNewCall={newCall}
    />
  )
}

export default App