const multer = require('multer')
const fs = require('fs')
const path = require('path')

const {
  transcribeAudio,
} = require('../services/openai.service')

const uploadDirectory = path.join(__dirname, '../../uploads')

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory)
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname) || '.webm'

    cb(
      null,
      `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}${extension}`,
    )
  },
})

const upload = multer({
  storage,
})

async function transcribeController(req, res) {
  let filePath = null

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Audio file is required',
      })
    }

    filePath = req.file.path

    const text = await transcribeAudio(filePath)

    return res.json({
      success: true,
      text,
    })
  } catch (error) {
    console.error('Transcription error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to transcribe audio',
    })
  } finally {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  }
}

module.exports = {
  upload,
  transcribeController,
}