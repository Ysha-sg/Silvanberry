const Inventory = require('../models/Inventory');

// Получить инвентарь пользователя
exports.getUserInventory = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!/^\d+$/.test(userId)) {
      return res.status(400).json({
        message: 'Некорректный ID пользователя'
      });
    }

    const inventory = await Inventory.getByUserId(userId);

    res.json(inventory);
  } catch (error) {
    console.error('Ошибка получения инвентаря:', error.message);
    res.status(500).json({
      message: 'Не удалось получить инвентарь'
    });
  }
};