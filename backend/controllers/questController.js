
const Quest = require('../models/Quest');

// Получить все задания
exports.getAllQuests = async (req, res) => {
  try {
    const quests = await Quest.getAll();
    res.json(quests);
  } catch (error) {
    console.error('Ошибка получения заданий:', error.message);
    res.status(500).json({
      message: 'Не удалось получить задания'
    });
  }
};

// Получить задания пользователя
exports.getUserQuests = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!/^\d+$/.test(userId)) {
      return res.status(400).json({
        message: 'Некорректный ID пользователя'
      });
    }

    const quests = await Quest.getByUserId(userId);
    res.json(quests);
  } catch (error) {
    console.error('Ошибка получения заданий пользователя:', error.message);
    res.status(500).json({
      message: 'Не удалось получить задания пользователя'
    });
  }
};

// Получить одно задание
exports.getQuestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'Некорректный ID задания'
      });
    }

    const quest = await Quest.getById(id);

    if (!quest) {
      return res.status(404).json({
        message: 'Задание не найдено'
      });
    }

    res.json(quest);
  } catch (error) {
    console.error('Ошибка получения задания:', error.message);
    res.status(500).json({
      message: 'Не удалось получить задание'
    });
  }
};
