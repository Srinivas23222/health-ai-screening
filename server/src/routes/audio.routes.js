const express = require('express')

const {
  upload,
  transcribeController,
} = require('../controllers/audio.controller')

const router = express.Router()

router.post(
  '/transcribe',
  upload.single('audio'),
  transcribeController,
)

module.exports = router