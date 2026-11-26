const { Pool } = require('pg');
require('dotenv').config();

console.log("Проверка подключения к БД:");
console.log("Пользователь:", process.env.DB_USER);
console.log("Пароль (длина):", process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : "ПАРОЛЬ НЕ НАЙДЕН!");
console.log("База данных:", process.env.DB_NAME);

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

module.exports = pool;