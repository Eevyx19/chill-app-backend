const express = require('express')
const router = express.Router()

const genreController = require('../controllers/genre.controller')

router.post('/', genreController.createGenre)
router.put('/:id', genreController.updateGenre)
router.delete('/:id', genreController.deleteGenre)

module.exports = router