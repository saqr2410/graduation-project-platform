const apperror = require("../utils/apperror")

module.exports = (...roles) => {

    console.log("roles", roles)

    return (req, res, next) => {
        if(!roles.includes(req.user.role)) {
            return next(apperror.create('this role is not authorized',401))
        }
        next()
    }

}
