const multer = require('multer')
const crypto = require('crypto')
const path = require('path')

const storage = multer.diskStorage({
    destination: path.join(process.cwd(), 'public', 'uploads'),
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname)
        const filename = `${crypto.randomUUID()}${extension}`
        cb(null, filename)
    }
})

const upload = multer({ storage: storage })

module.exports = upload