const express = require('express')

const router = express.Router()

const projectController = require('../controllers/projectcontroler')

const verifyToken = require('../middlewares/verifytoken')
const authorize = require('../middlewares/allowedto')



router.route('/')
    .get(projectController.getAllProjects)
    .post(verifyToken, projectController.createProject)



router.route('/:projectId')
    .get(projectController.getProject)
    .put(verifyToken, projectController.updateProject)
    .delete(verifyToken, projectController.deleteProject)


router.route('/:projectId/approve')
    .put(
        verifyToken,
        authorize('ADMIN'),
        projectController.approveProject
    )


module.exports = router