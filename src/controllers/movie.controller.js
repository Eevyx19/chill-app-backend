const movieService = require('../services/movie.services')

const listMovies = async (req, res) => {
    try {
        const movies = await movieService.listMovies()
        res.status(200).json({
            success: true,
            message: 'Movies berhasil ditampilkan',
            data: movies
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const getMovieDetail = async (req, res) => {
    try {
        const { id } = req.params
        const movieDetail = await movieService.getMovieDetail(id)
        res.status(200).json({
            success: true,
            message: 'Detail movie berhasil ditampilkan',
            data: movieDetail
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

module.exports = { listMovies, getMovieDetail }