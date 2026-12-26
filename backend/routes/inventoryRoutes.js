const express = require('express');
const router = express.Router();

const inventoryController = require('../controllers/inventoryController');

// Получить инвентарь пользователя по его ID
router.get('/:userId', inventoryController.getUserInventory);

module.exports = router;