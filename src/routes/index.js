const express = require('express')
const router = express.Router()

const movieRoutes = require('../routes/movies.routes')
const genreRoutes = require('../routes/genre.routes')

router.use('/movies', movieRoutes)
router.use('/genres', genreRoutes)

module.exports = router