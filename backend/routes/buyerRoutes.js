
const express = require('express');
const router = express.Router();

const buyerController = require('../controllers/buyerController');

// Все покупатели
router.get('/', buyerController.getAllBuyers);

// Покупатель по ID
router.get('/:id', buyerController.getBuyerById);

module.exports = router;
