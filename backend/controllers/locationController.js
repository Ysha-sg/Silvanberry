const Location = require('../models/Location');

// Получить все локации
exports.getAllLocations = async (req, res) => {
  try {
    const locations = await Location.getAll();

    res.json(locations);
  } catch (error) {
    console.error('Ошибка получения локаций:', error.message);
    res.status(500).json({
      message: 'Не удалось получить список локаций'
    });
  }
};

// Получить локацию по ID
exports.getLocationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'Некорректный ID локации'
      });
    }

    const location = await Location.getById(id);

    if (!location) {
      return res.status(404).json({
        message: 'Локация не найдена'
      });
    }

    res.json(location);
  } catch (error) {
    console.error('Ошибка получения локации:', error.message);
    res.status(500).json({
      message: 'Не удалось получить информацию о локации'
    });
  }
};