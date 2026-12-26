
const pool = require('../config/database');

class Sale {
  // Получить все продажи
  static async getAll() {
    const query = `
      SELECT
        s.id,
        s.user_id,
        u.display_name AS user_name,
        s.berry_id,
        b.name AS berry_name,
        b.slug AS berry_slug,
        s.buyer_id,
        bu.name AS buyer_name,
        s.quantity,
        s.unit_price,
        s.total_price,
        s.game_day,
        s.sold_at
      FROM sales s
      JOIN users u ON u.id = s.user_id
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      ORDER BY s.sold_at DESC, s.id DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить продажи конкретного пользователя
  static async getByUserId(userId) {
    const query = `
      SELECT
        s.id,
        s.user_id,
        s.berry_id,
        b.name AS berry_name,
        b.slug AS berry_slug,
        s.buyer_id,
        bu.name AS buyer_name,
        s.quantity,
        s.unit_price,
        s.total_price,
        s.game_day,
        s.sold_at
      FROM sales s
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      WHERE s.user_id = $1
      ORDER BY s.sold_at DESC, s.id DESC;
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  // Получить одну продажу по ID
  static async getById(id) {
    const query = `
      SELECT
        s.id,
        s.user_id,
        u.display_name AS user_name,
        s.berry_id,
        b.name AS berry_name,
        s.buyer_id,
        bu.name AS buyer_name,
        s.quantity,
        s.unit_price,
        s.total_price,
        s.game_day,
        s.sold_at
      FROM sales s
      JOIN users u ON u.id = s.user_id
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      WHERE s.id = $1;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = Sale;
