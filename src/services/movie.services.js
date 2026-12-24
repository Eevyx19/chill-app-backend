const { QueryTypes } = require("sequelize")
const sequelize = require("../config/db")

const listMovies = async () => {
    const movies = await sequelize.query(
        `SELECT * FROM movies ORDER BY id DESC`,
        { type: QueryTypes.SELECT }
    )

    return movies
}

const getMovieDetail = async (id) => {
    const movieDetail = await sequelize.query(
        `SELECT
            m.*,
            md.id,
            md.duration,
            md.cast,
            md.film_maker
        FROM movies AS m
        LEFT JOIN movie_details AS md ON m.id = md.movie_id
        WHERE m.id = ${id}`,
        { type: QueryTypes.SELECT }
    )
    return movieDetail
}

module.exports = { listMovies, getMovieDetail }