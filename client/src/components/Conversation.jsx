function Conversation({ messages }) {
  return (
    <div className="conversation">
      {messages.map((message, index) => (
        <div
          key={`${message.role}-${index}`}
          className={`message-row ${message.role}`}
        >
          <div className="message">
            <div className="message-label">
              {message.role === 'assistant'
                ? 'AI Assistant'
                : 'You'}
            </div>

            <div>{message.content}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Conversation