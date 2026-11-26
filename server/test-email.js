const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: 'art.morgomir666@gmail.com', // <-- напиши сюда свою почту
    subject: 'Тест отправки',
    text: 'Если ты это видишь, значит почта работает!'
}).then(info => {
    console.log('Письмо отправлено:', info.response);
}).catch(err => {
    console.log('ОШИБКА ПРИ ОТПРАВКЕ:');
    console.log(err);
});