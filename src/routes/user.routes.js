const express = require('express')
const router = express.Router()

const usercontroller = require('../controllers/usercontroler')
const userroles = require('../utils/user-roles')
const allowedto = require('../middlewares/allowedto')
const verifytoken = require('../middlewares/verifytoken')

router.route('/')
    .get(verifytoken, allowedto(userroles.ADMIN), usercontroller.getallusers)

router.route('/register')
    .post(usercontroller.register)

router.route('/login')
    .post(usercontroller.login)

router.route('/me')
    .get(verifytoken, usercontroller.getProfile)
    .put(verifytoken, usercontroller.updateProfile)

router.route('/:userId')
    .delete(verifytoken, allowedto(userroles.ADMIN), usercontroller.deleteUser)

module.exports = router
