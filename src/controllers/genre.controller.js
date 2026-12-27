const genreServices = require("../services/genre.services")

const createGenre = async (req, res) => {
    try {
        const { name } = req.body
        const addGenre = await genreServices.createGenre(name)
        res.status(201).json({
            success: true,
            message: 'Genre berhasil ditambahkan',
            data: addGenre
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const updateGenre = async (req, res) => {
    try {
        const { id } = req.params
        const { name } = req.body
        const updateGenre = await genreServices.updateGenre(id, name)
        res.status(200).json({
            success: true,
            message: 'Genre berhasil diupdate',
            data: updateGenre
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const deleteGenre = async (req, res) => {
    try {
        const { id } = req.params
        const deleteGenre = await genreServices.deleteGenre(id)
        res.status(200).json({
            success: true,
            message: 'Genre berhasil dihapus',
            data: deleteGenre
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

module.exports = { createGenre, updateGenre, deleteGenre }