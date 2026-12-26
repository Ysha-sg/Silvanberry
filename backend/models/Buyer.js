
const pool = require('../config/database');

class Buyer {
  // Получить всех покупателей
  static async getAll() {
    const query = `
      SELECT
        id,
        slug,
        name,
        description,
        base_multiplier,
        bonus_after_sales,
        bonus_percent,
        bonus_probability
      FROM buyers
      ORDER BY id;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить покупателя по ID
  static async getById(id) {
    const query = `
      SELECT
        id,
        slug,
        name,
        description,
        base_multiplier,
        bonus_after_sales,
        bonus_percent,
        bonus_probability
      FROM buyers
      WHERE id = $1;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = Buyer;
