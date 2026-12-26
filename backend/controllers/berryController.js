const Berry = require('../models/Berry');

// Получить все ягоды
exports.getAllBerries = async (req, res) => {
  try {
    const berries = await Berry.getAll();

    res.json(berries);
  } catch (error) {
    console.error('Ошибка получения ягод:', error.message);
    res.status(500).json({
      message: 'Не удалось получить список ягод'
    });
  }
};

// Получить ягоду по ID
exports.getBerryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'Некорректный ID ягоды'
      });
    }

    const berry = await Berry.getById(id);

    if (!berry) {
      return res.status(404).json({
        message: 'Ягода не найдена'
      });
    }

    res.json(berry);
  } catch (error) {
    console.error('Ошибка получения ягоды:', error.message);
    res.status(500).json({
      message: 'Не удалось получить информацию о ягоде'
    });
  }
};