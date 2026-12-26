
const express = require('express');
const router = express.Router();

const questController = require('../controllers/questController');

// Все задания
router.get('/', questController.getAllQuests);

// Задания конкретного пользователя
router.get('/user/:userId', questController.getUserQuests);

// Одно задание по ID
router.get('/:id', questController.getQuestById);

module.exports = router;
