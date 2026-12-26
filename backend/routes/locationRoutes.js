const express = require('express');
const router = express.Router();

const locationController = require('../controllers/locationController');

// Получить все локации
router.get('/', locationController.getAllLocations);

// Получить одну локацию по ID
router.get('/:id', locationController.getLocationById);

module.exports = router;