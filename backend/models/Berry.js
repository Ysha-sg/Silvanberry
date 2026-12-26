const pool = require('../config/database');

class Berry {
  // Получить все ягоды
  static async getAll() {
    const query = `
      SELECT
        b.id,
        b.slug,
        b.name,
        b.description,
        b.appearance,
        b.useful_properties,
        b.base_price,
        b.difficulty,
        b.season,
        b.image_path,
        COALESCE(
          ARRAY_AGG(DISTINCT l.name)
            FILTER (WHERE l.id IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS locations
      FROM berries b
      LEFT JOIN location_berries lb ON lb.berry_id = b.id
      LEFT JOIN locations l ON l.id = lb.location_id
      GROUP BY b.id
      ORDER BY b.id;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить одну ягоду по ID
  static async getById(id) {
    const query = `
      SELECT
        b.id,
        b.slug,
        b.name,
        b.description,
        b.appearance,
        b.useful_properties,
        b.base_price,
        b.difficulty,
        b.season,
        b.image_path,
        COALESCE(
          ARRAY_AGG(DISTINCT l.name)
            FILTER (WHERE l.id IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS locations
      FROM berries b
      LEFT JOIN location_berries lb ON lb.berry_id = b.id
      LEFT JOIN locations l ON l.id = lb.location_id
      WHERE b.id = $1
      GROUP BY b.id;
    `;

    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
}

module.exports = Berry;