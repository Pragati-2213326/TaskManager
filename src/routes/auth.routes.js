const express = require('express');
const router = express.Router();
const { register, login, me, getAllUsers } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, me);
router.get('/users', authenticate, getAllUsers);

module.exports = router;
