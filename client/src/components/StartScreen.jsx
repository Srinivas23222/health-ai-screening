function StartScreen({ onStart }) {
  return (
    <div className="screen start-screen">
      <div className="card">
        <div className="logo">♥</div>

        <h1>AI Health Screening</h1>

        <p>
          Have a short voice conversation with our AI
          health screening assistant.
        </p>

        <div className="disclaimer">
          This assistant provides informational screening
          only and does not provide medical diagnosis or
          treatment.
        </div>

        <button
          className="primary-button"
          onClick={onStart}
        >
          🎙 Start Call
        </button>
      </div>
    </div>
  )
}

export default StartScreen