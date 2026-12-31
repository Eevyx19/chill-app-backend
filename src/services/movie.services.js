const { QueryTypes } = require("sequelize")
const sequelize = require("../config/db")
const AppError = require("../utils/AppError")
const fs = require('fs/promises')
const path = require('path')


//function to show all list movies
const listMovies = async (queryParams) => {

    const { sort, search, order = 'DESC', ...filters } = queryParams

    const condition = []
    const replacements = {}

    if (search) {
        condition.push('m.title LIKE :search')
        replacements.search = `%${search}%`
    }

    const allowedFilter = {
        mediaType: 'm.media_type = :mediaType',
        ageRating: 'm.age_rating = :ageRating',
        releaseYear: 'm.release_year = :releaseYear'
    }

    Object.entries(allowedFilter).forEach(([key, value]) => {
        if (filters[key]) {
            condition.push(value)
            replacements[key] = filters[key]
        }
    })

    const allowedSort = {
        id: 'm.id',
        title: 'm.title',
        rating: 'm.rating'
    }

    const safeSortColumn = allowedSort[sort] || 'm.id'
    const safeOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC'

    const whereClause = condition.length > 0 ? `WHERE ${condition.join(' AND ')}` : ''

    //show all movie or series list
    const movies = await sequelize.query(
        `SELECT 
            m.*,
            CASE
                WHEN COUNT(g.id) = 0 THEN JSON_ARRAY()
                ELSE JSON_ARRAYAGG(g.name)
            END AS genres
        FROM movies AS m
        LEFT JOIN movie_genres AS mg ON m.id = mg.movie_id
        LEFT JOIN genres AS g ON mg.genre_id = g.id
        ${whereClause}
        GROUP BY m.id
        ORDER BY ${safeSortColumn} ${safeOrder}`,
        {
            replacements: replacements,
            type: QueryTypes.SELECT
        }
    )

    return movies
}

//function to show movie detail
const getMovieDetail = async (movieId) => {

    //show movie detail based on movieId
    const movie = await sequelize.query(
        `SELECT
            m.*,
            md.id,
            md.duration,
            md.cast,
            md.film_maker,
            CASE
                WHEN COUNT(g.id) = 0 THEN JSON_ARRAY()
                ELSE JSON_ARRAYAGG(g.name)
            END AS genres
        FROM movies AS m
        LEFT JOIN movie_details AS md ON m.id = md.movie_id
        LEFT JOIN movie_genres AS mg ON m.id = mg.movie_id
        LEFT JOIN genres AS g ON mg.genre_id = g.id
        WHERE m.id = :movieId
        GROUP BY m.id, md.id
        `,
        {
            replacements: { movieId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (!movie) {
        throw new AppError(404, 'Movie tidak ditemukan')
    }

    return movie
}

const createMovie = async (movieData) => {

    //payload from user input
    const {
        title,
        description,
        rating,
        ageRating,
        mediaType,
        releaseYear,
        isPremium,
        duration,
        cast,
        filmMaker,
        genreIds,
        posterUrl,
        backdropUrl
    } = movieData

    return await sequelize.transaction(async (transaction) => {

        //insert into movie table
        const [newMovieId] = await sequelize.query(
            `INSERT INTO movies (
            title,
            description,
            rating,
            age_rating,
            media_type,
            release_year,
            poster_url,
            backdrop_url,
            is_premium
        ) values (
            :title,
            :description,
            :rating,
            :ageRating,
            :mediaType,
            :releaseYear,
            :posterUrl,
            :backdropUrl,
            :isPremium
         )`,
            {
                replacements: {
                    title,
                    description,
                    rating,
                    ageRating,
                    mediaType,
                    releaseYear,
                    posterUrl,
                    backdropUrl,
                    isPremium
                },
                type: QueryTypes.INSERT,
                transaction: transaction,
            }
        )

        //format cast into array
        const formattedCast = Array.isArray(cast) ? JSON.stringify(cast) : JSON.stringify([])

        //format film maker into array
        const formattedFilmMaker = Array.isArray(filmMaker) ? JSON.stringify(filmMaker) : JSON.stringify([])

        //insert into movie_details table
        await sequelize.query(
            `INSERT INTO movie_details (
                movie_id,
                duration,
                cast,
                film_maker
            ) values (
                :newMovieId,
                :duration,
                :cast,
                :filmMaker
             )`,
            {
                replacements: {
                    newMovieId,
                    duration,
                    cast: formattedCast,
                    filmMaker: formattedFilmMaker
                },
                type: QueryTypes.INSERT,
                transaction: transaction
            }
        )

        //save all genres id into movie_genres table
        if (Array.isArray(genreIds) && genreIds.length > 0) {

            //remove duplicate id
            const uniqueGenreIds = [...new Set(genreIds)]

            //change to pair array example: [1, 1], [1, 2], [1, 3]
            const valueMovieGenres = uniqueGenreIds.map(genreId => [newMovieId, genreId])

            //insert pair array into movies_genres table
            await sequelize.query(
                `INSERT INTO movie_genres (
                    movie_id, genre_id
                ) values :valueMovieGenres`,
                {
                    replacements: { valueMovieGenres },
                    type: QueryTypes.INSERT,
                    transaction: transaction
                }
            )
        }

        //show created movie
        const createdMovie = await sequelize.query(
            `SELECT
                m.*,
                md.id AS detail_id,
                md.duration,
                md.cast,
                md.film_maker,
                CASE
                    WHEN COUNT(g.id) = 0 THEN JSON_ARRAY()
                    ELSE JSON_ARRAYAGG(g.name) 
                END AS genres
            FROM movies AS m
            LEFT JOIN movie_details AS md ON m.id = md.movie_id
            LEFT JOIN movie_genres AS mg ON m.id = mg.movie_id
            LEFT JOIN genres AS g ON mg.genre_id = g.id
            WHERE m.id = :newMovieId
            GROUP BY m.id, md.id
        `,
            {
                replacements: { newMovieId },
                type: QueryTypes.SELECT,
                plain: true,
                transaction: transaction
            }
        )

        return createdMovie
    })

}

const updateMovie = async (movieId, payload) => {

    //payload from user input
    const {
        title,
        description,
        rating,
        ageRating,
        mediaType,
        releaseYear,
        posterUrl,
        backdropUrl,
        isPremium,
        duration,
        cast,
        filmMaker,
        genreIds
    } = payload

    return await sequelize.transaction(async (transaction) => {

        //find movie if its exist based on movie id
        const movie = await sequelize.query(`
                SELECT
                    id,
                    poster_url,
                    backdrop_url
                FROM movies
                WHERE id = :movieId
            `,
            {
                replacements: { movieId },
                type: QueryTypes.SELECT,
                plain: true
            }
        )

        if (!movie) {
            throw new AppError(404, 'Movie tidak ditemukan')
        }

        //update movie based on movie id
        await sequelize.query(`
            UPDATE movies SET
                   title = :title,
                   description = :description,
                   rating = :rating,
                   age_rating = :ageRating,
                   media_type = :mediaType,
                   release_year = :releaseYear,
                   poster_url = :posterUrl,
                   backdrop_url = :backdropUrl,
                   is_premium = :isPremium
            WHERE id = :movieId
            `,
            {
                replacements: {
                    title,
                    description,
                    rating,
                    ageRating,
                    mediaType,
                    releaseYear,
                    posterUrl,
                    backdropUrl,
                    isPremium,
                    movieId
                },
                type: QueryTypes.UPDATE,
                transaction: transaction
            }
        )

        //Delete old poster if replaced
        if (posterUrl && movie.poster_url) {
            await fs.unlink(
                path.join(process.cwd(), 'public', 'uploads', movie.poster_url)
            ).catch(() => { })
        }

        // Delete old backdrop if replaced
        if (backdropUrl && movie.backdrop_url) {
            await fs.unlink(
                path.join(process.cwd(), 'public', 'uploads', movie.backdrop_url)
            ).catch(() => { })
        }

        //format cast into array
        const formattedCast = Array.isArray(cast) ? JSON.stringify(cast) : JSON.stringify([])

        //format flm maker into array
        const formattedFilmMaker = Array.isArray(filmMaker) ? JSON.stringify(filmMaker) : JSON.stringify([])

        //update movie details based on movie id
        await sequelize.query(
            `UPDATE movie_details SET
                duration = :duration,
                cast = :cast,
                film_maker = :filmMaker
             WHERE movie_id = :movieId`,
            {
                replacements: {
                    duration,
                    cast: formattedCast,
                    filmMaker: formattedFilmMaker,
                    movieId
                },
                type: QueryTypes.UPDATE,
                transaction: transaction
            }
        )

        //save all genre id into movie_genres
        if (Array.isArray(genreIds)) {

            //delete old movie genres based on movie id
            await sequelize.query(`
                DELETE FROM movie_genres
                WHERE movie_id = :movieId
                `,
                {
                    replacements: { movieId },
                    type: QueryTypes.DELETE,
                    transaction: transaction
                }
            )

            //add or update new genres
            if (genreIds.length > 0) {

                //remove duplicate genre id
                const uniqueGenreIds = [...new Set(genreIds)]

                //pair array movie id and genre id, example: [1, 3], [1, 9]
                const valueMovieGenres = uniqueGenreIds.map(genreId => [movieId, genreId])

                //insert paired array into movie_genres
                await sequelize.query(`
                    INSERT INTO movie_genres (
                        movie_id,
                        genre_id
                    ) values :valueMovieGenres
                    `,
                    {
                        replacements: { valueMovieGenres },
                        type: QueryTypes.INSERT,
                        transaction: transaction
                    }
                )
            }
        }

        //show updated movie in return
        const updatedMovie = await sequelize.query(
            `SELECT
                m.*,
                md.id AS detail_id,
                md.duration,
                md.cast,
                md.film_maker,
                CASE
                    WHEN COUNT(g.id) = 0 THEN JSON_ARRAY()
                    ELSE JSON_ARRAYAGG(g.name) 
                END AS genres
            FROM movies AS m
            LEFT JOIN movie_details AS md ON m.id = md.movie_id
            LEFT JOIN movie_genres AS mg ON m.id = mg.movie_id
            LEFT JOIN genres AS g ON mg.genre_id = g.id
            WHERE m.id = :movieId
            GROUP BY m.id, md.id
        `,
            {
                replacements: { movieId },
                type: QueryTypes.SELECT,
                plain: true,
                transaction: transaction
            }
        )

        return updatedMovie
    })
}

//function to delete movie based on id
const deleteMovie = async (movieId) => {

    //select delete movie
    const movie = await sequelize.query(`
            SELECT * FROM movies WHERE id = :movieId
        `,
        {
            replacements: { movieId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (movie.poster_url) {
        await fs.unlink(
            path.join(process.cwd(), 'public', 'uploads', movie.poster_url)
        ).catch(() => { })
    }

    if (movie.backdrop_url) {
        await fs.unlink(
            path.join(process.cwd(), 'public', 'uploads', movie.backdrop_url)
        ).catch(() => { })
    }
    //delete movie
    await sequelize.query(`
            DELETE FROM movies WHERE id = :movieId
        `,
        {
            replacements: { movieId },
            type: QueryTypes.DELETE
        }
    )


    return movie
}

module.exports = { listMovies, getMovieDetail, createMovie, updateMovie, deleteMovie }