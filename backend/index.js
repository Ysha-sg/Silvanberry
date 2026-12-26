
const express = require('express');
const path = require('path');

const pool = require('./config/database');
const routes = require('./routes');

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Обработка данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Подключение файлов сайта
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API
app.use('/api', routes);

// Если страница или адрес не найдены
app.use((req, res) => {
  res.status(404).json({
    message: 'Запрашиваемый адрес не найден'
  });
});

// Запуск сервера
async function startServer() {
  try {
    // Проверяем подключение к PostgreSQL
    const result = await pool.query(
      'SELECT current_database() AS database_name'
    );

    console.log('Подключение к PostgreSQL успешно.');
    console.log('Используется база данных:', result.rows[0].database_name);

    app.listen(PORT, () => {
      console.log(`Silvanberry запущен: http://localhost:${PORT}`);
      console.log(`Проверка API: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Не удалось запустить сервер.');
    console.error(error.message);
    process.exitCode = 1;
  }
}

startServer();

// Корректное закрытие подключения
process.on('SIGINT', async () => {
  console.log('\nЗавершение работы сервера...');
  await pool.end();
  process.exit(0);
});
