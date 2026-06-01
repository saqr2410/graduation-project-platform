const pool = require('../config/db')
const httpstatustext = require('../utils/httpstatustext')
const apperror = require('../utils/apperror')
const asyncwrapper = require('../middlewares/asyncwrapper')
const { validationResult } = require('express-validator')



const createProject = asyncwrapper(async (req, res, next) => {

    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        const error = apperror.create(
            errors.array(),
            400,
            httpstatustext.FAIL
        )
        return next(error)
    }

    const { title, description, department, year } = req.body

    const filePath = req.file ? req.file.path : null

    if (!filePath) {
        const error = apperror.create(
            'PDF file is required',
            400,
            httpstatustext.FAIL
        )
        return next(error)
    }

    const studentId = req.user.id

    const [result] = await pool.query(
        `INSERT INTO projects 
        (title, description, file_path, department, year, student_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            title,
            description,
            filePath,
            department,
            year,
            studentId,
            'pending'
        ]
    )

    res.status(201).json({
        status: httpstatustext.SUCCESS,
        message: 'Project created successfully',
        data: {
            projectId: result.insertId
        }
    })

})


const getAllProjects = asyncwrapper(async (req, res) => {

    const { search, department, year } = req.query

    let query = 'SELECT * FROM projects WHERE 1=1'
    let params = []

    if (search) {
        query += ' AND title LIKE ?'
        params.push(`%${search}%`)
    }

    if (department) {
        query += ' AND department = ?'
        params.push(department)
    }

    if (year) {
        query += ' AND year = ?'
        params.push(year)
    }

    const [projects] = await pool.query(query, params)

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: {
            projects
        }
    })
})


const approveProject = asyncwrapper(async (req, res, next) => {

    const { projectId } = req.params

    const [projects] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    if (projects.length === 0) {
        const error = apperror.create(
            'Project not found',
            404,
            httpstatustext.FAIL
        )
        return next(error)
    }

    await pool.query(
        'UPDATE projects SET status = ? WHERE id = ?',
        ['approved', projectId]
    )

    const [updatedProject] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: {
            project: updatedProject[0]
        }
    })
})

const getProject = asyncwrapper(async (req, res, next) => {

    const { projectId } = req.params

    const [projects] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    if (projects.length === 0) {

        const error = apperror.create(
            'Project not found',
            404,
            httpstatustext.FAIL
        )

        return next(error)
    }

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: {
            project: projects[0]
        }
    })

})


const deleteProject = asyncwrapper(async (req, res, next) => {

    const { projectId } = req.params

    const [projects] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    if (projects.length === 0) {
        const error = apperror.create(
            'Project not found',
            404,
            httpstatustext.FAIL
        )
        return next(error)
    }

    if (
        projects[0].student_id !== req.user.id &&
        req.user.role !== 'admin'
    ) {
        const error = apperror.create(
            'Unauthorized',
            403,
            httpstatustext.FAIL
        )
        return next(error)
    }

    await pool.query(
        'DELETE FROM projects WHERE id = ?',
        [projectId]
    )

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        message: 'Project deleted successfully'
    })

})


const updateProject = asyncwrapper(async (req, res, next) => {

    const { projectId } = req.params
    const { title, description, department, year } = req.body

    const [projects] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    if (projects.length === 0) {
        const error = apperror.create(
            'Project not found',
            404,
            httpstatustext.FAIL
        )
        return next(error)
    }

    if (
        projects[0].student_id !== req.user.id &&
        req.user.role !== 'admin'
    ) {
        const error = apperror.create(
            'Unauthorized',
            403,
            httpstatustext.FAIL
        )
        return next(error)
    }

    await pool.query(
        `UPDATE projects 
         SET title = ?, description = ?, department = ?, year = ?
         WHERE id = ?`,
        [title, description, department, year, projectId]
    )

    const [updatedProject] = await pool.query(
        'SELECT * FROM projects WHERE id = ?',
        [projectId]
    )

    res.status(200).json({
        status: httpstatustext.SUCCESS,
        data: {
            project: updatedProject[0]
        }
    })
})


module.exports = {
    createProject,
    getAllProjects,
    getProject,
    updateProject,
    deleteProject,
    approveProject
}