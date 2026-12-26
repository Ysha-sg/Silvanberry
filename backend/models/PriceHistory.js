
const pool = require('../config/database');

class PriceHistory {
  // Получить последние цены всех ягод у всех покупателей
  static async getCurrentPrices() {
    const query = `
      SELECT DISTINCT ON (ph.berry_id, ph.buyer_id)
        ph.id,
        ph.berry_id,
        b.name AS berry_name,
        b.slug AS berry_slug,
        ph.buyer_id,
        bu.name AS buyer_name,
        ph.game_day,
        ph.base_price,
        ph.change_percent,
        ph.price,
        ph.created_at
      FROM price_history ph
      JOIN berries b ON b.id = ph.berry_id
      JOIN buyers bu ON bu.id = ph.buyer_id
      ORDER BY
        ph.berry_id,
        ph.buyer_id,
        ph.game_day DESC,
        ph.created_at DESC,
        ph.id DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Получить историю цен конкретной ягоды
  static async getByBerryId(berryId) {
    const query = `
      SELECT
        ph.id,
        ph.berry_id,
        b.name AS berry_name,
        ph.buyer_id,
        bu.name AS buyer_name,
        ph.game_day,
        ph.base_price,
        ph.change_percent,
        ph.price,
        ph.created_at
      FROM price_history ph
      JOIN berries b ON b.id = ph.berry_id
      JOIN buyers bu ON bu.id = ph.buyer_id
      WHERE ph.berry_id = $1
      ORDER BY ph.game_day DESC, ph.buyer_id;
    `;

    const result = await pool.query(query, [berryId]);
    return result.rows;
  }

  // Получить историю цен конкретного покупателя
  static async getByBuyerId(buyerId) {
    const query = `
      SELECT
        ph.id,
        ph.berry_id,
        b.name AS berry_name,
        ph.buyer_id,
        bu.name AS buyer_name,
        ph.game_day,
        ph.base_price,
        ph.change_percent,
        ph.price,
        ph.created_at
      FROM price_history ph
      JOIN berries b ON b.id = ph.berry_id
      JOIN buyers bu ON bu.id = ph.buyer_id
      WHERE ph.buyer_id = $1
      ORDER BY ph.game_day DESC, ph.berry_id;
    `;

    const result = await pool.query(query, [buyerId]);
    return result.rows;
  }
}

module.exports = PriceHistory;
