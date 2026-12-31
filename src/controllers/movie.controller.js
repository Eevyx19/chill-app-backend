const movieServices = require('../services/movie.services')

const listMovies = async (req, res) => {
    try {
        const queryParams = req.query
        const movies = await movieServices.listMovies(queryParams)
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
        const movieDetail = await movieServices.getMovieDetail(id)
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

const createMovie = async (req, res) => {
    try {
        const payload = req.body
        const { posterUrl, backdropUrl } = req.files || {}
        const movieData = {
            ...payload,
            cast: JSON.parse(req.body.cast || '[]'),
            filmMaker: JSON.parse(req.body.filmMaker || '[]'),
            genreIds: JSON.parse(req.body.genreIds || '[]'),
            posterUrl: posterUrl?.[0]?.filename || null,
            backdropUrl: backdropUrl?.[0]?.filename || null
        }
        const createdMovie = await movieServices.createMovie(movieData)
        res.status(201).json({
            success: true,
            message: 'Movie berhasil dibuat',
            data: createdMovie
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const updateMovie = async (req, res) => {
    try {
        const { id } = req.params
        const payload = req.body
        const { posterUrl, backdropUrl } = req.files || {}
        const movieData = {
            ...payload,
            cast: JSON.parse(req.body.cast || '[]'),
            filmMaker: JSON.parse(req.body.filmMaker || '[]'),
            genreIds: JSON.parse(req.body.genreIds || '[]'),
            posterUrl: posterUrl?.[0]?.filename || null,
            backdropUrl: backdropUrl?.[0]?.filename || null
        }
        const updatedMovie = await movieServices.updateMovie(id, movieData)
        res.status(200).json({
            success: true,
            message: 'Movie berhasil diupdate',
            data: updatedMovie
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params
        const deletedMovie = await movieServices.deleteMovie(id)
        res.status(200).json({
            success: true,
            message: 'Movie berhasil dihapus',
            data: deletedMovie
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

module.exports = { listMovies, getMovieDetail, createMovie, updateMovie, deleteMovie }