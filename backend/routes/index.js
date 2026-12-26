const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Проверка работы сервера и подключения к PostgreSQL
router.get('/health', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database_name,
        current_schema() AS schema_name
    `);

    res.json({
      status: 'ok',
      message: 'Silvanberry API работает',
      database: result.rows[0].database_name,
      schema: result.rows[0].schema_name
    });
  } catch (error) {
    console.error('Ошибка проверки базы данных:', error.message);

    res.status(500).json({
      status: 'error',
      message: 'Не удалось подключиться к базе данных'
    });
  }
});

// Получение списка таблиц
router.get('/db-check', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    res.json({
      tables: result.rows.map(row => row.tablename),
      count: result.rowCount
    });
  } catch (error) {
    console.error('Ошибка получения таблиц:', error.message);

    res.status(500).json({
      message: 'Не удалось получить список таблиц'
    });
  }
});

module.exports = router;
