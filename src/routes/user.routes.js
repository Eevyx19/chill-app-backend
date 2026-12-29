const express = require('express')
const router = express.Router()

const userController = require('../controllers/user.controller')
const authMiddleWare = require('../middlewares/auth')

router.use(authMiddleWare.verifyToken)

router.get('/my-lists', userController.getMyLists)
router.post('/my-lists', userController.addToMyLists)
router.delete('/my-lists/', userController.removeFromMyLists)

module.exports = router