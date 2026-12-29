const { QueryTypes } = require("sequelize")
const sequelize = require("../config/db")
const AppError = require("../utils/AppError")
const jwt = require('jsonwebtoken')

const verifyToken = async (req, res, next) => {
    const header = req.headers.authorization || ''
    const [scheme, token] = header.split(' ')

    if (scheme !== 'Bearer' || !token) {
        throw new AppError(401, 'Token tidak ditemukan')
    }

    let decoded
    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )
    } catch (error) {
        throw new AppError(401, 'Token tidak valid')
    }

    const userId = decoded.id

    const user = await sequelize.query(`
            SELECT
                u.id,
                u.username,
                u.email
            FROM users AS u
            WHERE u.id = :userId
            LIMIT 1
        `,
        {
            replacements: { userId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (!user) {
        throw new AppError('User tidak ditemukan')
    }

    req.user = user

    next()
}

module.exports = { verifyToken }