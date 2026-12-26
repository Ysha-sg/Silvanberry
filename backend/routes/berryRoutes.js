const express = require('express');
const router = express.Router();

const berryController = require('../controllers/berryController');

// Получить все ягоды
router.get('/', berryController.getAllBerries);

// Получить одну ягоду по ID
router.get('/:id', berryController.getBerryById);

module.exports = router;