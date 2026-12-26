const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');

// Получить всех пользователей
router.get('/', userController.getAllUsers);

// Получить пользователя по ID
router.get('/:id', userController.getUserById);

module.exports = router;