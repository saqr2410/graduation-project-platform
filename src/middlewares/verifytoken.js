const jwt = require('jsonwebtoken')
const httpstatustext = require('../utils/httpstatustext')
const apperror = require('../utils/apperror')

const verifytoken = (req, res, next) => {

    const authheader = req.headers.authorization

    if (!authheader) {
        return next(
            apperror.create('token is required', 401, httpstatustext.ERROR)
        )
    }

    const token = authheader.split(' ')[1]

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded

        next()

    } catch (err) {
        return next(
            apperror.create('invalid token', 401, httpstatustext.ERROR)
        )
    }
}

module.exports = verifytoken