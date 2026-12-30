const authServices = require('../services/auth.services')
const { verifyEmail } = require('../services/email.services')

const registerUser = async (req, res) => {
    try {
        const payload = req.body
        const user = await authServices.register(payload)
        res.status(201).json({
            success: true,
            message: 'User berhasil dibuat',
            data: user
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const verificationEmail = async (req, res) => {
    try {
        const { token } = req.query
        const verificationEmail = await verifyEmail(token)
        res.status(200).send(`
            <h1>Email Berhasil Diverifikasi!</h1>
            <p>Akun kamu sekarang sudah aktif.</p>
            `)
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }
}

const loginUser = async (req, res) => {
    try {
        const payload = req.body
        const user = await authServices.login(payload)
        res.status(200).json({
            success: true,
            message: 'Berhasil login',
            data: user
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Interal server error'
        })
    }

}

module.exports = { registerUser, loginUser, verificationEmail }