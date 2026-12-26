
const express = require('express');
const router = express.Router();

const {
  getAllSales,
  getSalesByUserId,
  getSaleById,
  sellInventory
} = require('../controllers/saleController');

// Продажа выбранных ягод
router.post('/sell', sellInventory);

// Получить все продажи
router.get('/', getAllSales);

// Получить продажи игрока
router.get('/user/:userId', getSalesByUserId);

// Получить конкретную продажу
router.get('/:id', getSaleById);

module.exports = router;
