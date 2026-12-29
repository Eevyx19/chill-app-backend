const express = require('express')
const router = express.Router()

const genreController = require('../controllers/genre.controller')
const authMiddleWare = require('../middlewares/auth')

router.use(authMiddleWare.verifyToken)

router.post('/', genreController.createGenre)
router.put('/:id', genreController.updateGenre)
router.delete('/:id', genreController.deleteGenre)

module.exports = router