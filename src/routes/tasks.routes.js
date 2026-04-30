const express = require('express');
const router = express.Router();
const { createTask, getTasks, updateTaskStatus, deleteTask } = require('../controllers/tasks.controller');
const { authenticate, requireRole } = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/', requireRole('ADMIN'), createTask);
router.get('/', getTasks);
router.patch('/:id/status', updateTaskStatus); // Any authenticated user can update status
router.delete('/:id', requireRole('ADMIN'), deleteTask);

module.exports = router;
