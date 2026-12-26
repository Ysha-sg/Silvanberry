const User = require('../models/User');

// Получить всех пользователей
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();

    res.json(users);
  } catch (error) {
    console.error('Ошибка получения пользователей:', error.message);
    res.status(500).json({
      message: 'Не удалось получить список пользователей'
    });
  }
};

// Получить пользователя по ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'Некорректный ID пользователя'
      });
    }

    const user = await User.getById(id);

    if (!user) {
      return res.status(404).json({
        message: 'Пользователь не найден'
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Ошибка получения пользователя:', error.message);
    res.status(500).json({
      message: 'Не удалось получить информацию о пользователе'
    });
  }
};