require('dotenv').config()

const transporter = require('../config/email')
const User = require('../models/user')
const AppError = require('../utils/AppError')


const sendVerificationEmail = async (email, token) => {

    try {
        const verificationUrl = `${process.env.CLIENT_URL}/auth/verify-email?token=${token}`

        await transporter.sendMail({
            from: process.env.SMTP_EMAIL,
            to: email,
            subject: 'Verifikasi Akun Chill App',
            text: `Silakan verifikasi akun kamu melalui link berikut: ${verificationUrl}`,
            html: `
            <h2>Verifikasi Akun</h2>
            <p>Terima kasih sudah melakukan registrasi.</p>
            <p>Klik link berikut untuk memverifikasi email kamu:</p>
            <a href="${verificationUrl}">Verifikasi Email</a>
        `
        })
    } catch (error) {
        console.log(error.message)
    }
}

const verifyEmail = async (token) => {
    const user = await User.findOne({
        where: { token }
    })

    if (!user) {
        throw new AppError(400, 'Token verifikasi tidak valid')
    }

    await User.update(
        {
            token: null
        },
        {
            where: { id: user.id }
        }
    )
}

module.exports = { sendVerificationEmail, verifyEmail }
