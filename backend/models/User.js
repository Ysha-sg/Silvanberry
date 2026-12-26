const pool = require('../config/database');

class User {
  // Получить всех пользователей
  static async getAll() {
    const query = `
      SELECT
        u.id,
        u.username,
        u.display_name,
        u.role,
        u.balance,
        u.game_day,
        u.stamina,
        u.created_at,

        (
          SELECT COUNT(*)
          FROM berry_discoveries bd
          WHERE bd.user_id = u.id
        )::integer AS discovered_berries,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
        )::integer AS assigned_quests,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
            AND uq.status = 'completed'
        )::integer AS completed_quests,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
            AND uq.status = 'in_progress'
        )::integer AS active_quests

      FROM users u
      ORDER BY u.id;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить одного пользователя по ID
  static async getById(id) {
    const query = `
      SELECT
        u.id,
        u.username,
        u.display_name,
        u.role,
        u.balance,
        u.game_day,
        u.stamina,
        u.created_at,

        (
          SELECT COUNT(*)
          FROM berry_discoveries bd
          WHERE bd.user_id = u.id
        )::integer AS discovered_berries,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
        )::integer AS assigned_quests,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
            AND uq.status = 'completed'
        )::integer AS completed_quests,

        (
          SELECT COUNT(*)
          FROM user_quests uq
          WHERE uq.user_id = u.id
            AND uq.status = 'in_progress'
        )::integer AS active_quests

      FROM users u
      WHERE u.id = $1;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = User;