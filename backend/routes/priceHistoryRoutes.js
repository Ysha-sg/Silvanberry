
const express = require('express');
const router = express.Router();

const priceHistoryController = require('../controllers/priceHistoryController');

// Последние цены всех ягод
router.get('/', priceHistoryController.getCurrentPrices);

// История цен конкретной ягоды
router.get('/berry/:berryId', priceHistoryController.getPricesByBerry);

// История цен конкретного покупателя
router.get('/buyer/:buyerId', priceHistoryController.getPricesByBuyer);

module.exports = router;
