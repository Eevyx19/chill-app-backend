const express = require('express')
const router = express.Router()

const movieController = require('../controllers/movie.controller')

router.get('/', movieController.listMovies)
router.get('/:id', movieController.getMovieDetail)

module.exports = router