
const express = require('express');
const path = require('path');

const pool = require('./config/database');

const berryRoutes = require('./routes/berryRoutes');
const locationRoutes = require('./routes/locationRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const userRoutes = require('./routes/userRoutes');
const questRoutes = require('./routes/questRoutes');
const buyerRoutes = require('./routes/buyerRoutes');
const priceHistoryRoutes = require('./routes/priceHistoryRoutes');
const saleRoutes = require('./routes/saleRoutes');
const discoveryRoutes = require('./routes/discoveryRoutes');

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Обработка данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Подключение файлов сайта
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Проверка API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Silvanberry API работает'
  });
});

// Подключение маршрутов
app.use('/api/berries', berryRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/quests', questRoutes);
app.use('/api/buyers', buyerRoutes);
app.use('/api/prices', priceHistoryRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/discoveries', discoveryRoutes);

// Проверка подключения к базе данных
app.get('/api/db-check', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT COUNT(*) AS table_count
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
    `);

    res.json({
      status: 'ok',
      database: 'silvanberry_db',
      tables: Number(result.rows[0].table_count)
    });
  } catch (error) {
    console.error('Ошибка проверки базы данных:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Не удалось проверить базу данных'
    });
  }
});

// Если адрес не найден
app.use((req, res) => {
  res.status(404).json({
    message: 'Запрашиваемый адрес не найден'
  });
});

// Запуск сервера
async function startServer() {
  try {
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
