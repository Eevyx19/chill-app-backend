require('dotenv').config()
const { v4: uuidv4 } = require('uuid')
const { Op } = require("sequelize")
const AppError = require("../utils/AppError")
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require("../models/user")
const { sendVerificationEmail } = require('./email.services')

const publicUser = (user) => ({
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    email: user.email
})

const register = async (payload) => {

    //payload input from client
    const { username, fullName, email, password } = payload

    const verificationToken = uuidv4()

    //make sure username is available
    const findExistUsername = await User.findOne({
        where: {
            [Op.or]: [
                { username },
                { email }
            ]
        }
    })

    //throw new error if username not available
    if (findExistUsername) {
        throw new AppError(409, 'Username sudah digunakan, coba username lain')
    }

    //hash password before insert into database
    const hashedPassword = await bcrypt.hash(password, 10)

    //send email verification
    await sendVerificationEmail(email, verificationToken)

    //register user
    const user = await User.create({
        username,
        fullName,
        email,
        password: hashedPassword,
        token: verificationToken
    })

    return publicUser(user)
}

const login = async (payload) => {

    //payload from client
    const { identifier, password } = payload

    //match username or email based on identifier
    const user = await User.scope('withPassword').findOne({
        where: {
            [Op.or]: [
                { username: identifier },
                { email: identifier }
            ]
        }
    })

    //condition if usermame or email not match
    if (!user) {
        throw new AppError(401, 'Username/email atau password salah')
    }

    //condition if password not match
    const isValidUser = await bcrypt.compare(password, user.password)

    if (!isValidUser) {
        throw new AppError(401, 'Username/email atau password salah')
    }

    if (user.token !== null) {
        throw new AppError(401, 'Verifikasi email terlebih dahulu')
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