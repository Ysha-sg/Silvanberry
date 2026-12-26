
const pool = require('../config/database');

// Получить все продажи
async function getAllSales(req, res) {
  try {
    const result = await pool.query(`
      SELECT
        s.*,
        u.display_name AS user_name,
        b.name AS berry_name,
        bu.name AS buyer_name
      FROM sales s
      JOIN users u ON u.id = s.user_id
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      ORDER BY s.sold_at DESC, s.id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения продаж:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении продаж' });
  }
}

// Получить продажи конкретного игрока
async function getSalesByUserId(req, res) {
  try {
    const { userId } = req.params;

    if (!/^\d+$/.test(userId)) {
      return res.status(400).json({ message: 'Некорректный ID игрока' });
    }

    const result = await pool.query(`
      SELECT
        s.*,
        b.name AS berry_name,
        bu.name AS buyer_name
      FROM sales s
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      WHERE s.user_id = $1
      ORDER BY s.sold_at DESC, s.id DESC
    `, [userId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения продаж игрока:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении продаж' });
  }
}

// Получить одну продажу
async function getSaleById(req, res) {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ message: 'Некорректный ID продажи' });
    }

    const result = await pool.query(`
      SELECT
        s.*,
        u.display_name AS user_name,
        b.name AS berry_name,
        bu.name AS buyer_name
      FROM sales s
      JOIN users u ON u.id = s.user_id
      JOIN berries b ON b.id = s.berry_id
      JOIN buyers bu ON bu.id = s.buyer_id
      WHERE s.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Продажа не найдена' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка получения продажи:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении продажи' });
  }
}

// Продать все спелые ягоды выбранному закупщику
async function sellInventory(req, res) {
  const { userId, buyerId } = req.body;

  if (
    !userId ||
    !buyerId ||
    !/^\d+$/.test(String(userId)) ||
    !/^\d+$/.test(String(buyerId))
  ) {
    return res.status(400).json({
      message: 'Необходимо указать корректные ID игрока и закупщика'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Блокируем запись игрока на время продажи
    const userResult = await client.query(`
      SELECT id, balance, game_day
      FROM users
      WHERE id = $1
      FOR UPDATE
    `, [userId]);

    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Игрок не найден' });
    }

    const user = userResult.rows[0];

    // Получаем выбранного закупщика
    const buyerResult = await client.query(`
      SELECT *
      FROM buyers
      WHERE id = $1
    `, [buyerId]);

    if (buyerResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Закупщик не найден' });
    }

    const buyer = buyerResult.rows[0];

    // Создаём статистику игрока у закупщика, если её ещё нет
    await client.query(`
      INSERT INTO buyer_user_stats (user_id, buyer_id, sales_count)
      VALUES ($1, $2, 0)
      ON CONFLICT (user_id, buyer_id) DO NOTHING
    `, [userId, buyerId]);

    // Блокируем статистику, чтобы бонус не начислился дважды
    const statsResult = await client.query(`
      SELECT sales_count
      FROM buyer_user_stats
      WHERE user_id = $1 AND buyer_id = $2
      FOR UPDATE
    `, [userId, buyerId]);

    const previousSales = Number(statsResult.rows[0].sales_count);

    // Проверяем, доступен ли бонус закупщика
    let bonusPercent = 0;
    let bonusApplied = false;

    const bonusAfterSales = Number(buyer.bonus_after_sales);
    const bonusProbability = Number(buyer.bonus_probability);
    const possibleBonus = Number(buyer.bonus_percent);

    if (previousSales >= bonusAfterSales && possibleBonus > 0) {
      const randomNumber = Math.random() * 100;

      if (randomNumber < bonusProbability) {
        bonusPercent = possibleBonus;
        bonusApplied = true;
      }
    }

    // Получаем спелые ягоды игрока и блокируем их записи
    const inventoryResult = await client.query(`
      SELECT
        i.id AS inventory_id,
        i.berry_id,
        i.ripe_quantity,
        b.name AS berry_name,
        b.base_price
      FROM inventory i
      JOIN berries b ON b.id = i.berry_id
      WHERE i.user_id = $1
        AND i.ripe_quantity > 0
      FOR UPDATE OF i
    `, [userId]);

    if (inventoryResult.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(400).json({
        message: 'У вас нет спелых ягод для продажи'
      });
    }

    let totalEarned = 0;
    const soldBerries = [];

    // Обрабатываем каждую ягоду
    for (const berry of inventoryResult.rows) {
      // Получаем последнюю актуальную цену у выбранного закупщика
      const priceResult = await client.query(`
        SELECT price
        FROM price_history
        WHERE berry_id = $1
          AND buyer_id = $2
        ORDER BY game_day DESC, created_at DESC, id DESC
        LIMIT 1
      `, [berry.berry_id, buyerId]);

      const currentPrice = priceResult.rows.length > 0
        ? Number(priceResult.rows[0].price)
        : Number(berry.base_price);

      // Применяем бонус к цене
      const unitPrice = Math.round(
        currentPrice * (1 + bonusPercent / 100) * 100
      ) / 100;

      const quantity = Number(berry.ripe_quantity);

      const totalPrice = Math.round(
        unitPrice * quantity * 100
      ) / 100;

      // Записываем продажу
      await client.query(`
        INSERT INTO sales (
          user_id,
          berry_id,
          buyer_id,
          quantity,
          unit_price,
          total_price,
          game_day
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        userId,
        berry.berry_id,
        buyerId,
        quantity,
        unitPrice,
        totalPrice,
        user.game_day
      ]);

      // Списываем спелые ягоды
      await client.query(`
        UPDATE inventory
        SET ripe_quantity = 0,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `, [berry.inventory_id]);

      totalEarned += totalPrice;

      soldBerries.push({
        berry_name: berry.berry_name,
        quantity: quantity,
        unit_price: unitPrice,
        total_price: totalPrice
      });
    }

    totalEarned = Math.round(totalEarned * 100) / 100;

    // Начисляем деньги игроку
    const updatedUser = await client.query(`
      UPDATE users
      SET balance = balance + $1
      WHERE id = $2
      RETURNING balance
    `, [totalEarned, userId]);

    // Одна операция продажи увеличивает счётчик на единицу
    await client.query(`
      UPDATE buyer_user_stats
      SET sales_count = sales_count + 1
      WHERE user_id = $1 AND buyer_id = $2
    `, [userId, buyerId]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Ягоды успешно проданы!',
      buyer_name: buyer.name,
      sold_berries: soldBerries,
      bonus_applied: bonusApplied,
      bonus_percent: bonusPercent,
      total_earned: totalEarned,
      new_balance: Number(updatedUser.rows[0].balance)
    });

  } catch (error) {
    await client.query('ROLLBACK');

    console.error('Ошибка продажи ягод:', error);

    res.status(500).json({
      message: 'Не удалось продать ягоды. Попробуйте ещё раз.'
    });
  } finally {
    client.release();
  }
}

module.exports = {
  getAllSales,
  getSalesByUserId,
  getSaleById,
  sellInventory
};
