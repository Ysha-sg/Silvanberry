
const Buyer = require('../models/Buyer');

// Получить всех покупателей
exports.getAllBuyers = async (req, res) => {
  try {
    const buyers = await Buyer.getAll();
    res.json(buyers);
  } catch (error) {
    console.error('Ошибка получения покупателей:', error.message);
    res.status(500).json({
      message: 'Не удалось получить список покупателей'
    });
  }
};

// Получить покупателя по ID
exports.getBuyerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'Некорректный ID покупателя'
      });
    }

    const buyer = await Buyer.getById(id);

    if (!buyer) {
      return res.status(404).json({
        message: 'Покупатель не найден'
      });
    }

    res.json(buyer);
  } catch (error) {
    console.error('Ошибка получения покупателя:', error.message);
    res.status(500).json({
      message: 'Не удалось получить информацию о покупателе'
    });
  }
};
