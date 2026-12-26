
const pool = require('../config/database');

class Quest {
  // Получить все задания
  static async getAll() {
    const query = `
      SELECT
        q.id,
        q.slug,
        q.title,
        q.description,
        q.quest_type,
        q.sequence_number,
        q.giver,
        q.required_berry_id,
        q.required_quantity,
        q.reward_description,
        q.repeatable,
        b.name AS required_berry_name
      FROM quests q
      LEFT JOIN berries b ON b.id = q.required_berry_id
      ORDER BY
        CASE WHEN q.quest_type = 'main' THEN 0 ELSE 1 END,
        q.sequence_number,
        q.id;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить задания конкретного пользователя
  static async getByUserId(userId) {
    const query = `
      SELECT
        q.id,
        q.slug,
        q.title,
        q.description,
        q.quest_type,
        q.sequence_number,
        q.giver,
        q.required_berry_id,
        q.required_quantity,
        q.reward_description,
        q.repeatable,
        b.name AS required_berry_name,
        COALESCE(uq.status, 'locked') AS status,
        COALESCE(uq.current_quantity, 0) AS current_quantity,
        uq.started_at,
        uq.completed_at
      FROM quests q
      LEFT JOIN berries b ON b.id = q.required_berry_id
      LEFT JOIN user_quests uq
        ON uq.quest_id = q.id
        AND uq.user_id = $1
      ORDER BY
        CASE WHEN q.quest_type = 'main' THEN 0 ELSE 1 END,
        q.sequence_number,
        q.id;
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  // Получить одно задание по ID
  static async getById(id) {
    const query = `
      SELECT
        q.*,
        b.name AS required_berry_name
      FROM quests q
      LEFT JOIN berries b ON b.id = q.required_berry_id
      WHERE q.id = $1;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = Quest;
