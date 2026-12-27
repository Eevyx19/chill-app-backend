const express = require('express')
const router = express.Router()

const authRoutes = require('./auth.routes')
const movieRoutes = require('./movie.routes')
const genreRoutes = require('../routes/genre.routes')

router.use('/auth', authRoutes)
router.use('/movies', movieRoutes)
router.use('/genres', genreRoutes)

module.exports = router