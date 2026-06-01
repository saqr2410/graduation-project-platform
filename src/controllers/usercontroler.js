const pool = require('../config/db')
const asyncwrapper = require('../middlewares/asyncwrapper')
const apperror = require('../utils/apperror')
const httpstatustext = require('../utils/httpstatustext')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const genrateJWT = require('../utils/genrateJWT')


const getallusers = asyncwrapper(async (req, res) => {

    console.log(req.headers);

    const [rows] = await pool.query(
        'SELECT id, name, email, role, department, section FROM users'
    )

    res.json({status: httpstatustext.SUCCESS,data: {users: rows}})

})



const register = asyncwrapper (async (req, res, next) => {
    
     const { firstName, lastName, email, password, role } = req.body

    const [userResult] = await pool.query('SELECT * FROM users WHERE email = ?',[email])

    if(userResult.length > 0) {
        const error = apperror.create('user already exist', 400 , httpstatustext.FAIL ) 
        return next(error)
    }

    const hashedPassword = await bcrypt.hash(password, 10)

     const [insertResult] = await pool.query(
        `INSERT INTO users (name, email, password, role)
         VALUES (?, ?, ?, ?)`,
        [`${firstName} ${lastName}`, email, hashedPassword, role || 'student']
    )

    const newUser = {
        id: insertResult.insertId,
        firstName,
        lastName,
        email,
        role: role || 'student'
    }
    const token = genrateJWT({email: newUser.email,id: newUser.id,role: newUser.role})  


    res.status(201).json({status: httpstatustext.SUCCESS,data: {user: newUser,token}})
})



const login = asyncwrapper(async (req, res, next) => {

    const { email, password } = req.body

    if (!email || !password) {
        return next(apperror.create('Email and password are required',400,httpstatustext.FAIL))
    }
  
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?',[email])

    if (rows.length === 0) {
        return next(apperror.create('User not found',404,httpstatustext.FAIL))
    }

    const user = rows[0]

    const match = await bcrypt.compare(password, user.password)

    if (!match) {
        return next(apperror.create('Invalid password',401,httpstatustext.FAIL))
    }

    const token = genrateJWT({email: user.email,id: user.id,role: user.role})

    res.status(200).json({status: httpstatustext.SUCCESS,data: {user: {id: user.id,name: user.name,email: user.email,role: user.role},token}})
})

const getProfile = asyncwrapper(async (req, res, next) => {

    const userId = req.user.id

    const [rows] = await pool.query(
        'SELECT id, name, email, role, department, section FROM users WHERE id = ?',
        [userId]
    )

    if (rows.length === 0) {
        return next(apperror.create('User not found', 404, httpstatustext.FAIL))
    }

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: { user: rows[0] }
    })
})



const updateProfile = asyncwrapper(async (req, res, next) => {

    const userId = req.user.id
    const { name, department, section } = req.body

    await pool.query(
        `UPDATE users 
         SET name = ?, department = ?, section = ?
         WHERE id = ?`,
        [name, department, section, userId]
    )

    const [updatedUser] = await pool.query(
        'SELECT id, name, email, role, department, section FROM users WHERE id = ?',
        [userId]
    )

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: { user: updatedUser[0] }
    })
})



const deleteUser = asyncwrapper(async (req, res, next) => {

    const { userId } = req.params

    const [user] = await pool.query(
        'SELECT * FROM users WHERE id = ?',
        [userId]
    )

    if (user.length === 0) {
        return next(apperror.create('User not found', 404, httpstatustext.FAIL))
    }

    await pool.query(
        'DELETE FROM users WHERE id = ?',
        [userId]
    )

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        message: 'User deleted successfully'
    })
})





module.exports = {
    getallusers,
    register,
    login,
    getProfile,
    updateProfile,
    deleteUser
}