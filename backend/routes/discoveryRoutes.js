
const express = require('express');
const router = express.Router();

const discoveryController = require('../controllers/discoveryController');

router.get('/user/:userId', discoveryController.getUserDiscoveries);
router.post('/', discoveryController.addDiscovery);

module.exports = router;
