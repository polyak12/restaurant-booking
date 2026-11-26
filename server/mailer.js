const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // Пароль приложения из 16 символов
    }
});

const sendBookingEmail = async (to, userName, restaurantName, date, time) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: to,
        subject: 'Подтверждение бронирования',
        html: `
            <h3>Здравствуйте, ${userName}!</h3>
            <p>Ваша бронь в ресторане <strong>${restaurantName}</strong> успешно создана.</p>
            <p>Дата: <strong>${date}</strong></p>
            <p>Время: <strong>${time}</strong></p>
            <p>Ждем вас!</p>
        `
    };
    await transporter.sendMail(mailOptions);
};

module.exports = { sendBookingEmail };