
const pool = require('../config/database');

// Получить все открытые ягоды пользователя
exports.getUserDiscoveries = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!/^\d+$/.test(userId)) {
            return res.status(400).json({
                message: 'Некорректный ID пользователя'
            });
        }

        const result = await pool.query(
            `SELECT
                bd.id,
                bd.user_id,
                bd.berry_id,
                bd.discovered_at,
                b.slug AS berry_slug,
                b.name AS berry_name
            FROM berry_discoveries bd
            JOIN berries b ON b.id = bd.berry_id
            WHERE bd.user_id = $1
            ORDER BY bd.discovered_at`,
            [userId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error('Ошибка получения открытых ягод:', error);

        res.status(500).json({
            message: 'Не удалось получить открытые ягоды'
        });
    }
};


// Открыть новую ягоду
exports.addDiscovery = async (req, res) => {
    try {
        const { userId, berryId } = req.body;

        if (
            !userId ||
            !berryId ||
            !/^\d+$/.test(String(userId)) ||
            !/^\d+$/.test(String(berryId))
        ) {
            return res.status(400).json({
                message: 'Некорректные данные'
            });
        }

        const result = await pool.query(
            `INSERT INTO berry_discoveries (user_id, berry_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, berry_id) DO NOTHING
             RETURNING *`,
            [userId, berryId]
        );

        res.status(201).json({
            success: true,
            message: result.rows.length
                ? 'Ягода успешно открыта'
                : 'Эта ягода уже открыта'
        });

    } catch (error) {
        console.error('Ошибка открытия ягоды:', error);

        if (error.code === '23503') {
            return res.status(404).json({
                message: 'Пользователь или ягода не найдены'
            });
        }

        res.status(500).json({
            message: 'Не удалось сохранить открытие ягоды'
        });
    }
};
