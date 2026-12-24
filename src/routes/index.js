const express = require('express')
const router = express.Router()

const movieRoutes = require('../routes/movies.routes')

router.use('/movies', movieRoutes)

module.exports = router