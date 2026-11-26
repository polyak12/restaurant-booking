const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
const { sendBookingEmail } = require('./mailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. РЕГИСТРАЦИЯ ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) return res.status(400).json({ message: 'Пользователь уже существует' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await pool.query(
            'INSERT INTO users (name, email, password, phone) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, phone',
            [name, email, hashedPassword, phone]
        );
        res.json(newUser.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 2. ВХОД (ЛОГИН) ---
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) return res.status(401).json({ message: 'Неверный email или пароль' });

        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) return res.status(401).json({ message: 'Неверный email или пароль' });

        const token = jwt.sign(
            { id: user.rows[0].id, role: user.rows[0].role, restaurant_id: user.rows[0].restaurant_id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );
        
        res.json({ 
            token, 
            user: { 
                id: user.rows[0].id, 
                name: user.rows[0].name, 
                email: user.rows[0].email, 
                role: user.rows[0].role,
                restaurant_id: user.rows[0].restaurant_id,
                phone: user.rows[0].phone,
                birth_date: user.rows[0].birth_date
            } 
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 3. ПОЛУЧИТЬ РЕСТОРАНЫ (С РЕЙТИНГОМ) ---
app.get('/api/restaurants', async (req, res) => {
    try {
        const restaurants = await pool.query(`
            SELECT r.*, COALESCE(ROUND(AVG(rev.rating)::numeric, 1), 0)::float as average_rating
            FROM restaurants r
            LEFT JOIN reviews rev ON r.id = rev.restaurant_id
            GROUP BY r.id
            ORDER BY r.id
        `);
        res.json(restaurants.rows);
    } catch (err) {
        console.error("Ошибка при получении ресторанов:", err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 4. ПОЛУЧИТЬ СТОЛИКИ РЕСТОРАНА ---
app.get('/api/restaurants/:id/tables', async (req, res) => {
    try {
        const { id } = req.params;
        const tables = await pool.query('SELECT * FROM tables WHERE restaurant_id = $1', [id]);
        res.json(tables.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 5. СОЗДАТЬ БРОНЬ (С ПРОВЕРКОЙ ВРЕМЕННЫХ СЛОТОВ) ---
app.post('/api/bookings', async (req, res) => {
    try {
        const { table_ids, user_id, booking_date, booking_time, guests_count } = req.body;

        if (!table_ids || table_ids.length === 0) {
            return res.status(400).json({ message: 'Выберите хотя бы один столик' });
        }

        // 1. Проверка на прошлое время
        const now = new Date();
        const bookingDateTime = new Date(`${booking_date}T${booking_time}`);
        if (bookingDateTime < now) {
            return res.status(400).json({ message: 'Нельзя бронировать столик на прошедшее время' });
        }

        // 2. Проверка на занятость КАЖДОГО выбранного столика (с учетом 2-часового слота)
        const bookingDurationHours = 2; 
        const startTime = new Date(`${booking_date}T${booking_time}`);
        const endTime = new Date(startTime.getTime() + bookingDurationHours * 60 * 60 * 1000);

        for (let tableId of table_ids) {
            // Ищем брони на этот столик, где время пересекается с нашим
            const conflict = await pool.query(
                `SELECT * FROM bookings 
                 WHERE status NOT IN ('cancelled', 'no_show') 
                 AND table_ids @> $1::jsonb
                 AND booking_date = $2
                 AND (
                     -- Бронь начинается в наш интервал
                     (booking_time >= $3 AND booking_time < $4)
                     OR
                     -- Наша бронь начинается в интервал существующей (учитывая её длительность в 2 часа)
                     (booking_time <= $3 AND (booking_time + interval '2 hours') > $3)
                 )`,
                [JSON.stringify([tableId]), booking_date, booking_time, endTime.toTimeString().slice(0, 5)]
            );
            if (conflict.rows.length > 0) {
                return res.status(400).json({ message: `Столик занят в это время` });
            }
        }

        // 3. Создание брони
        const newBooking = await pool.query(
            'INSERT INTO bookings (table_ids, user_id, booking_date, booking_time, guests_count) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [JSON.stringify(table_ids), user_id, booking_date, booking_time, guests_count]
        );

        // 4. Отправка письма
        const userRes = await pool.query('SELECT name, email FROM users WHERE id = $1', [user_id]);
        const restaurantRes = await pool.query(`SELECT r.name FROM restaurants r JOIN tables t ON r.id = t.restaurant_id WHERE t.id = $1`, [table_ids[0]]);
        
        if (userRes.rows.length > 0 && restaurantRes.rows.length > 0) {
            try {
                await sendBookingEmail(userRes.rows[0].email, userRes.rows[0].name, restaurantRes.rows[0].name, booking_date, booking_time);
                console.log("Письмо успешно отправлено на", userRes.rows[0].email);
            } catch (mailError) {
                console.log("ОШИБКА ОТПРАВКИ ПИСЬМА:", mailError.message);
            }
        }

        res.json(newBooking.rows[0]);
    } catch (err) {
        console.error("КРИТИЧЕСКАЯ ОШИБКА:", err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 6. ПОЛУЧИТЬ ВСЕ БРОНИ (ДЛЯ АДМИНА КОНКРЕТНОГО РЕСТОРАНА) ---
app.get('/api/bookings', async (req, res) => {
    try {
        const { restaurant_id } = req.query; 
        let queryText = `
            SELECT b.id, b.booking_date, b.booking_time, b.status, b.guests_count, u.name as user_name, u.email, r.name as restaurant_name,
                (SELECT STRING_AGG(t.table_number, ', ') FROM tables t WHERE t.id::text IN (SELECT jsonb_array_elements_text(b.table_ids))) as table_numbers
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN tables t_first ON t_first.id = (b.table_ids->>0)::int
            JOIN restaurants r ON t_first.restaurant_id = r.id
        `;
        const values = [];
        if (restaurant_id && restaurant_id !== 'null') {
            queryText += ` WHERE r.id = $1 `;
            values.push(restaurant_id);
        }
        queryText += ` ORDER BY b.booking_date DESC, b.booking_time DESC`;
        const bookings = await pool.query(queryText, values);
        res.json(bookings.rows);
    } catch (err) {
        console.error("Ошибка при получении броней для админа:", err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 7. ПОЛУЧИТЬ БРОНИ КОНКРЕТНОГО ПОЛЬЗОВАТЕЛЯ ---
app.get('/api/bookings/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const bookings = await pool.query(`
            SELECT b.id, b.booking_date, b.booking_time, b.status, b.guests_count, r.name as restaurant_name,
                (SELECT STRING_AGG(t.table_number, ', ') FROM tables t WHERE t.id::text IN (SELECT jsonb_array_elements_text(b.table_ids))) as table_numbers
            FROM bookings b
            JOIN tables t_first ON t_first.id = (b.table_ids->>0)::int
            JOIN restaurants r ON t_first.restaurant_id = r.id
            WHERE b.user_id = $1
            ORDER BY b.booking_date DESC, b.booking_time DESC
        `, [userId]);
        res.json(bookings.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 8. ОТМЕНИТЬ БРОНЬ ---
app.delete('/api/bookings/:id', async (req, res) => {
    try {
        await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = $1", [req.params.id]);
        res.json({ message: "Бронь отменена" });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 9. ИЗМЕНИТЬ СТАТУС БРОНИ (ДЛЯ АДМИНА) ---
app.put('/api/bookings/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        await pool.query('UPDATE bookings SET status = $1 WHERE id = $2', [status, req.params.id]);
        res.json({ message: "Статус обновлен" });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 10. СТАТИСТИКА ДЛЯ АДМИНА (ПО КОНКРЕТНОМУ РЕСТОРАНУ) ---
app.get('/api/analytics', async (req, res) => {
    try {
        const { restaurant_id } = req.query;
        const filterCondition = (restaurant_id && restaurant_id !== 'null') ? `WHERE r.id = ${parseInt(restaurant_id)}` : '';

        const totalBookings = await pool.query(`SELECT COUNT(*) FROM bookings b JOIN tables t ON b.table_ids->>0 = t.id::text JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition}`);
        const cancelledBookings = await pool.query(`SELECT COUNT(*) FROM bookings b JOIN tables t ON b.table_ids->>0 = t.id::text JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition} ${filterCondition ? 'AND' : 'WHERE'} b.status = 'cancelled'`);
        const noShowBookings = await pool.query(`SELECT COUNT(*) FROM bookings b JOIN tables t ON b.table_ids->>0 = t.id::text JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition} ${filterCondition ? 'AND' : 'WHERE'} b.status = 'no_show'`);
        
        const popularTable = await pool.query(`
            SELECT table_number, COUNT(*) as count FROM (
                SELECT t.table_number FROM bookings b JOIN tables t ON t.id::text IN (SELECT jsonb_array_elements_text(b.table_ids)) JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition}
            ) as expanded GROUP BY table_number ORDER BY count DESC LIMIT 1
        `);

        const bookingsByHour = await pool.query(`
            SELECT TO_CHAR(b.booking_time, 'HH24:00') as hour, COUNT(*) as count FROM bookings b JOIN tables t ON b.table_ids->>0 = t.id::text JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition} ${filterCondition ? 'AND' : 'WHERE'} b.status NOT IN ('cancelled', 'no_show') GROUP BY TO_CHAR(b.booking_time, 'HH24:00') ORDER BY hour
        `);

        const bookingsByDay = await pool.query(`
            SELECT EXTRACT(ISODOW FROM b.booking_date) as day_num, COUNT(*) as count FROM bookings b JOIN tables t ON b.table_ids->>0 = t.id::text JOIN restaurants r ON t.restaurant_id = r.id ${filterCondition} ${filterCondition ? 'AND' : 'WHERE'} b.status NOT IN ('cancelled', 'no_show') GROUP BY EXTRACT(ISODOW FROM b.booking_date) ORDER BY day_num
        `);

        const daysMap = { 1: 'Пн', 2: 'Вт', 3: 'Ср', 4: 'Чт', 5: 'Пт', 6: 'Сб', 7: 'Вс' };
        const formattedDays = bookingsByDay.rows.map(row => ({ day: daysMap[row.day_num], count: parseInt(row.count) }));

        const total = parseInt(totalBookings.rows[0].count);
        const cancelled = parseInt(cancelledBookings.rows[0].count);
        const noShow = parseInt(noShowBookings.rows[0].count);
        const totalRevenue = (total - cancelled - noShow) * 2500;
        
        const noShowRate = total > 0 ? ((noShow / total) * 100).toFixed(1) : 0;
        const cancelledRate = total > 0 ? ((cancelled / total) * 100).toFixed(1) : 0;
        const successfulBookings = total - cancelled - noShow;
        const averageCheck = successfulBookings > 0 ? (totalRevenue / successfulBookings).toFixed(0) : 0;

        res.json({
            totalBookings: total,
            cancelledBookings: cancelled,
            noShowBookings: noShow,
            popularTable: popularTable.rows[0] || { table_number: 'Нет данных', count: 0 },
            bookingsByHour: bookingsByHour.rows,
            bookingsByDay: formattedDays,
            totalRevenue: totalRevenue,
            noShowRate: parseFloat(noShowRate),
            cancelledRate: parseFloat(cancelledRate),
            averageCheck: parseInt(averageCheck)
        });
    } catch (err) {
        console.error("Ошибка аналитики:", err.message);
        res.status(500).send('Ошибка сервера при сборе статистики');
    }
});

// --- 11. ОБНОВИТЬ ДАННЫЕ ПОЛЬЗОВАТЕЛЯ ---
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, phone, birth_date } = req.body;
        
        const safeBirthDate = (birth_date && birth_date.trim() !== '') ? birth_date : null;

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            await pool.query(
                'UPDATE users SET name = $1, email = $2, password = $3, phone = $4, birth_date = $5 WHERE id = $6', 
                [name, email, hashedPassword, phone, safeBirthDate, id]
            );
        } else {
            await pool.query(
                'UPDATE users SET name = $1, email = $2, phone = $3, birth_date = $4 WHERE id = $5', 
                [name, email, phone, safeBirthDate, id]
            );
        }
        
        const updatedUser = await pool.query('SELECT id, name, email, role, restaurant_id, phone, birth_date FROM users WHERE id = $1', [id]);
        res.json(updatedUser.rows[0]);
    } catch (err) {
        console.error("Ошибка при обновлении профиля:", err.message);
        if (err.code === '23505') {
            res.status(400).json({ message: 'Этот email уже занят' });
        } else {
            res.status(500).json({ message: 'Ошибка сервера: ' + err.message });
        }
    }
});

// --- 12. ПОЛУЧИТЬ ОТЗЫВЫ ---
app.get('/api/restaurants/:id/reviews', async (req, res) => {
    try {
        const { id } = req.params;
        const reviews = await pool.query(`SELECT r.id, r.rating, r.comment, r.created_at, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.restaurant_id = $1 ORDER BY r.created_at DESC`, [id]);
        res.json(reviews.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 13. ДОБАВИТЬ ОТЗЫВ ---
app.post('/api/restaurants/:id/reviews', async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id, rating, comment } = req.body;
        if (!user_id) return res.status(401).json({ message: 'Войдите, чтобы оставить отзыв' });
        const newReview = await pool.query('INSERT INTO reviews (restaurant_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *', [id, user_id, rating, comment]);
        res.json(newReview.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

// --- 14. ОБНОВИТЬ РЕСТОРАН ---
app.put('/api/restaurants/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, address, cuisine, image_url } = req.body;
        const updated = await pool.query('UPDATE restaurants SET name = $1, description = $2, address = $3, cuisine = $4, image_url = $5 WHERE id = $6 RETURNING *', [name, description, address, cuisine, image_url, id]);
        res.json(updated.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Ошибка сервера');
    }
});

app.listen(process.env.PORT || 5000, () => {
    console.log(`Сервер запущен на порту ${process.env.PORT || 5000}`);
});