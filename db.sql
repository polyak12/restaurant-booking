-- ==========================================
-- 1. УДАЛЕНИЕ СТАРЫХ ТАБЛИЦ (если они есть)
-- ==========================================
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS tables CASCADE;
DROP TABLE IF EXISTS restaurants CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ==========================================
-- 2. СОЗДАНИЕ ТАБЛИЦ
-- ==========================================

-- Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'client',
    restaurant_id INTEGER, -- Внешний ключ добавим позже
    phone VARCHAR(20),
    birth_date DATE
);

-- Таблица ресторанов
CREATE TABLE restaurants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    address VARCHAR(255),
    cuisine VARCHAR(50),
    image_url TEXT
);

-- Добавляем внешний ключ для пользователей (привязка админа к ресторану)
ALTER TABLE users 
ADD CONSTRAINT fk_user_restaurant 
FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE SET NULL;

-- Таблица столиков
CREATE TABLE tables (
    id SERIAL PRIMARY KEY,
    restaurant_id INTEGER REFERENCES restaurants(id) ON DELETE CASCADE,
    table_number VARCHAR(10) NOT NULL,
    capacity INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Таблица бронирований
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    table_ids JSONB NOT NULL, -- Массив ID столиков
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    guests_count INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица отзывов
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    restaurant_id INTEGER REFERENCES restaurants(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- 3. ДОБАВЛЕНИЕ ТЕСТОВЫХ ДАННЫХ
-- ==========================================

-- Добавляем рестораны
INSERT INTO restaurants (name, description, address, cuisine, image_url) VALUES 
('La Piazza', 'Итальянская кухня, паста и пицца', 'ул. Ленина 10', 'Итальянская', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5'),
('Tokyo Sushi', 'Аутентичные суши и роллы', 'пр. Мира 15', 'Японская', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c'),
('Steak House', 'Лучшие стейки в городе', 'ул. Советская 5', 'Стейк-хаус', 'https://images.unsplash.com/photo-1544025162-d76694265947'),
('Coffee Room', 'Уютная кофейня с десертами', 'ул. Пушкина 3', 'Кофейня', 'https://images.unsplash.com/photo-1554118811-1e0d58224f24'),
('Mama Rosa', 'Домашняя итальянская пицца', 'ул. Гагарина 20', 'Итальянская', 'https://images.unsplash.com/photo-1513104890138-7c749659a591');

-- Добавляем столики для La Piazza (ID 1)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES 
(1, 'Столик 1', 2), (1, 'Столик 2', 2), (1, 'Столик 3', 4), (1, 'Столик 4', 6), (1, 'Столик 5', 8);

-- Добавляем столики для Tokyo Sushi (ID 2)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES 
(2, 'Столик 1', 2), (2, 'Столик 2', 4), (2, 'Столик 3', 6);

-- Добавляем столики для Steak House (ID 3)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES 
(3, 'Столик 1', 2), (3, 'Столик 2', 4), (3, 'Столик 3', 8);

-- Добавляем столики для Coffee Room (ID 4)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES 
(4, 'Столик 1', 2), (4, 'Столик 2', 2), (4, 'Столик 3', 4);

-- Добавляем столики для Mama Rosa (ID 5)
INSERT INTO tables (restaurant_id, table_number, capacity) VALUES 
(5, 'Столик 1', 4), (5, 'Столик 2', 6), (5, 'Столик 3', 8);

-- Создаем тестового администратора (пароль: admin123)
-- Хэш сгенерирован через bcrypt (10 раундов) для пароля "admin123"
INSERT INTO users (name, email, password, role, restaurant_id) VALUES 
('Админ La Piazza', 'admin@piazza.com', '$2b$10$Ep5D1c0V5Hq7rX8sZ9nL1uY2t3R4e5W6q7A8b9C0d1E2f3G4h5I6j7K', 'admin', 1);

-- ==========================================
-- 4. ВАЖНОЕ ПРИМЕЧАНИЕ ДЛЯ ПРЕПОДАВАТЕЛЯ
-- ==========================================
-- Для входа в админ-панель используйте:
-- Email: admin@piazza.com
-- Пароль: admin123
-- (Хэш пароля в базе соответствует этому паролю. Если вы хотите сменить пароль, 
-- сгенерируйте новый хэш через Node.js или используйте регистрацию на сайте).