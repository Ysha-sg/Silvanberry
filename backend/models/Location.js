const pool = require('../config/database');

class Location {
  // Получить все локации
  static async getAll() {
    const query = `
      SELECT
        l.id,
        l.slug,
        l.name,
        l.location_type,
        l.description,
        l.difficulty,
        l.stamina_cost_per_minute,
        l.map_order,
        l.map_x,
        l.map_y,
        l.is_initially_open,
        COALESCE(
          ARRAY_AGG(DISTINCT b.name)
            FILTER (WHERE b.id IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS berries
      FROM locations l
      LEFT JOIN location_berries lb ON lb.location_id = l.id
      LEFT JOIN berries b ON b.id = lb.berry_id
      GROUP BY l.id
      ORDER BY l.map_order NULLS LAST, l.id;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить одну локацию по ID
  static async getById(id) {
    const query = `
      SELECT
        l.id,
        l.slug,
        l.name,
        l.location_type,
        l.description,
        l.difficulty,
        l.stamina_cost_per_minute,
        l.map_order,
        l.map_x,
        l.map_y,
        l.is_initially_open,
        COALESCE(
          ARRAY_AGG(DISTINCT b.name)
            FILTER (WHERE b.id IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS berries
      FROM locations l
      LEFT JOIN location_berries lb ON lb.location_id = l.id
      LEFT JOIN berries b ON b.id = lb.berry_id
      WHERE l.id = $1
      GROUP BY l.id;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = Location;