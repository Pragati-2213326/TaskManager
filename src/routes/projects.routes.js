const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectById, deleteProject } = require('../controllers/projects.controller');
const { authenticate, requireRole } = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/', requireRole('ADMIN'), createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.delete('/:id', requireRole('ADMIN'), deleteProject);

module.exports = router;
