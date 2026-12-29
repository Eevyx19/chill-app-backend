const { QueryTypes } = require("sequelize")
const sequelize = require("../config/db")
const AppError = require("../utils/AppError")
const jwt = require('jsonwebtoken')

const findExistUser = async (id) => {
    const existUser = await sequelize.query(`
            SELECT * FROM users WHERE id = :id
        `,
        {
            replacements: { id },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    if (!existUser) {
        throw new AppError(404, 'User tidak ditemukan')
    }
}

const publicUser = (user) => ({
    id: user.id,
    username: user.username
})

const register = async (payload) => {

    //payload input from client
    const { username, email, password } = payload

    //make sure username is available
    const findExistUsername = await sequelize.query(`
            SELECT 
                u.username 
            FROM users AS u
            WHERE u.username = :username
        `,
        {
            replacements: { username },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    //throw new error if username not available
    if (findExistUsername) {
        throw new AppError(409, 'Username sudah digunakan, coba username lain')
    }

    //register user
    const [newUserId] = await sequelize.query(`
            INSERT INTO users (
                username,
                email,
                password
            ) values (
                :username,
                :email,
                :password
             )
        `,
        {
            replacements: { username, email, password },
            type: QueryTypes.INSERT
        })

    //show registered user
    const registeredUser = await sequelize.query(`
            SELECT 
                u.id, 
                u.username, 
                u.email
            FROM users AS u 
            WHERE id = :newUserId
        `,
        {
            replacements: { newUserId },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    return registeredUser
}

const login = async (payload) => {

    //payload from client
    const { identifier, password } = payload

    //match username or email based on identifier
    const user = await sequelize.query(`
            SELECT
                id,
                username,
                email,
                password
            FROM users
            WHERE username = :identifier
                OR email = :identifier
            LIMIT 1
        `,
        {
            replacements: { identifier },
            type: QueryTypes.SELECT,
            plain: true
        }
    )

    //checking id user
    await findExistUser(user.id)

    //condition if usermame or email not match
    if (!user) {
        throw new AppError(401, 'Username/Email atau password salah')
    }

    //condition if password not match
    if (password !== user.password) {
        throw new AppError(401, 'Username/Email atau password salah')
    }

    //sign jwt token
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    )

    return {
        token,
        user: publicUser(user)
    }
}

module.exports = { register, login }