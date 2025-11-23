const express = require('express')
const { Login, signUp } = require('../controllers/userController')


const router = express.Router()

router.route('/login').post(Login)

router.route('/signup').post(signUp)

module.exports = router;