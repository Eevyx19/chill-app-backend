const userServices = require('../services/user.services')

const getMyLists = async (req, res) => {
    try {
        const userId = req.user.id
        const myLists = await userServices.getMyLists(userId)
        res.status(200).json({
            success: true,
            message: 'List saya berhasil ditampilkan',
            data: myLists
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const addToMyLists = async (req, res) => {
    try {
        const userId = req.user.id
        const { movieId } = req.body

        const myLists = await userServices.addMovieLists(userId, movieId)
        res.status(201).json({
            success: true,
            message: 'Movie berhasil ditambahkan ke daftar saya'
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const removeFromMyLists = async (req, res) => {
    try {
        const userId = req.user.id
        const { movieId } = req.body
        const deleteMyLists = await userServices.removeMovieFromLists(userId, movieId)
        res.status(200).json({
            success: true,
            message: 'Movie berhasil dihapus dari daftar saya'
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}
module.exports = { getMyLists, addToMyLists, removeFromMyLists }