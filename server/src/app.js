const express = require('express')
const cors = require('cors')

const audioRoutes = require('./routes/audio.routes')

const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  }),
)

app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Health AI Screening API is running',
  })
})

app.use('/api/audio', audioRoutes)

module.exports = app