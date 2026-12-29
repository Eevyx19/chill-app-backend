const { QueryTypes } = require("sequelize")
const sequelize = require("../config/db")
const AppError = require("../utils/AppError")

const findExistUser = async (userId) => {
    const user = await sequelize.query(`
            SELECT
                id,
                username,
                email
            FROM users
            WHERE id = :userId
            LIMIT 1
        `,
        {
            replacements: { userId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (!user) {
        throw new AppError(409, 'User tidak ditemukan')
    }

    return user
}

const findExistMovie = async (userId, movieId) => {
    const [existsMovie, existsMovieInMyLists] = await Promise.all([
        sequelize.query(`
            SELECT
                id
            FROM movies
            WHERE id = :movieId
            `,
            {
                replacements: { movieId },
                type: QueryTypes.SELECT,
                plain: true
            }
        ),
        sequelize.query(`
            SELECT
                id
            FROM my_lists
            WHERE user_id = :userId
            AND movie_id = :movieId
            LIMIT 1
        `,
            {
                replacements: { userId, movieId },
                type: QueryTypes.SELECT,
                plain: true
            }
        )
    ])

    if (!existsMovie) {
        throw new AppError(404, 'Movie tidak ditemukan')
    }

    if (existsMovieInMyLists) {
        throw new AppError(409, 'Movie sudah ada di My List')
    }

    return existsMovieInMyLists
}

const getMyLists = async (userId) => {

    await findExistUser(userId)

    const myLists = await sequelize.query(`
            SELECT
                m.*,
                CASE
                    WHEN COUNT(g.id) = 0 THEN JSON_ARRAY()
                    ELSE JSON_ARRAYAGG(g.name) 
                END AS genres
            FROM my_lists AS my
            LEFT JOIN movies AS m ON m.id = my.movie_id
            LEFT JOIN movie_genres AS mg ON m.id = mg.movie_id
            LEFT JOIN genres AS g ON mg.genre_id = g.id
            WHERE my.user_id = :userId
            GROUP BY my.id , m.id
            ORDER BY my.id DESC
        `,
        {
            replacements: { userId },
            type: QueryTypes.SELECT
        })

    return myLists
}

const addMovieLists = async (userId, movieId) => {

    await findExistMovie(userId, movieId)

    const [result] = await sequelize.query(`
            INSERT INTO my_lists (
            user_id, movie_id
            ) values (
            :userId, :movieId
            )
        `,
        {
            replacements: { userId, movieId },
            type: QueryTypes.INSERT
        }
    )

    return {
        id: result,
        userId: userId,
        movieId: movieId
    }
}

const removeMovieFromLists = async (userId, movieId) => {
    await sequelize.query(`
            DELETE FROM 
                my_lists 
            WHERE user_id = :userId
            AND movie_id = :movieId
        `,
        {
            replacements: { userId, movieId },
            type: QueryTypes.DELETE
        }
    )
}

module.exports = { addMovieLists, getMyLists, removeMovieFromLists }