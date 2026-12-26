
const PriceHistory = require('../models/PriceHistory');

// Получить последние цены всех ягод
exports.getCurrentPrices = async (req, res) => {
  try {
    const prices = await PriceHistory.getCurrentPrices();
    res.json(prices);
  } catch (error) {
    console.error('Ошибка получения цен:', error.message);
    res.status(500).json({
      message: 'Не удалось получить актуальные цены'
    });
  }
};

// Получить историю цен ягоды
exports.getPricesByBerry = async (req, res) => {
  try {
    const { berryId } = req.params;

    if (!/^\d+$/.test(berryId)) {
      return res.status(400).json({
        message: 'Некорректный ID ягоды'
      });
    }

    const prices = await PriceHistory.getByBerryId(berryId);
    res.json(prices);
  } catch (error) {
    console.error('Ошибка получения истории цен ягоды:', error.message);
    res.status(500).json({
      message: 'Не удалось получить историю цен ягоды'
    });
  }
};

// Получить историю цен покупателя
exports.getPricesByBuyer = async (req, res) => {
  try {
    const { buyerId } = req.params;

    if (!/^\d+$/.test(buyerId)) {
      return res.status(400).json({
        message: 'Некорректный ID покупателя'
      });
    }

    const prices = await PriceHistory.getByBuyerId(buyerId);
    res.json(prices);
  } catch (error) {
    console.error('Ошибка получения истории цен покупателя:', error.message);
    res.status(500).json({
      message: 'Не удалось получить историю цен покупателя'
    });
  }
};
