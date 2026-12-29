const express = require('express')
const router = express.Router()

const movieController = require('../controllers/movie.controller')
const authMiddleWare = require('../middlewares/auth')

router.get('/', movieController.listMovies)
router.get('/:id', movieController.getMovieDetail)

router.use(authMiddleWare.verifyToken)

router.post('/', movieController.createMovie)
router.put('/:id', movieController.updateMovie)
router.delete('/:id', movieController.deleteMovie)

module.exports = router