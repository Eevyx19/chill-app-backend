const express = require('express')
const router = express.Router()

const movieController = require('../controllers/movie.controller')
const authMiddleWare = require('../middlewares/auth')
const upload = require('../config/multer')

router.get('/', movieController.listMovies)
router.get('/:id', movieController.getMovieDetail)

router.use(authMiddleWare.verifyToken)

router.post('/', upload.fields([
    { name: 'posterUrl', maxCount: 1 },
    { name: 'backdropUrl', maxCount: 1 }
]), movieController.createMovie)

router.put('/:id', upload.fields([
    { name: 'posterUrl', maxCount: 1 },
    { name: 'backdropUrl', maxCount: 1 }
]), movieController.updateMovie)

router.delete('/:id', movieController.deleteMovie)

module.exports = router