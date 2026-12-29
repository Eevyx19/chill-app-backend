const express = require('express')
const router = express.Router()

const authRoutes = require('./auth.routes')
const movieRoutes = require('./movie.routes')
const genreRoutes = require('./genre.routes')
const userRoutes = require('./user.routes')

router.use('/auth', authRoutes)
router.use('/movies', movieRoutes)
router.use('/genres', genreRoutes)
router.use('/user/', userRoutes)

module.exports = router