const pool = require('../config/database');

class Inventory {
  // Получить инвентарь конкретного пользователя
  static async getByUserId(userId) {
    const query = `
      SELECT
        i.id,
        i.user_id,
        i.berry_id,
        i.ripe_quantity,
        i.unripe_quantity,
        i.updated_at,
        b.slug AS berry_slug,
        b.name AS berry_name,
        b.base_price,
        b.image_path
      FROM inventory i
      JOIN berries b ON b.id = i.berry_id
      WHERE i.user_id = $1
      ORDER BY b.id;
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }
}

module.exports = Inventory;