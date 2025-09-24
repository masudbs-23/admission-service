const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  service: 'gmail',
  secure: false,
  auth: {
    user: 'porao404@gmail.com',
    pass: 'qwze rqfu yjad jwoj',
  }
});

const sendMail = async ({ to, subject, html, text }) => {
  const info = await transporter.sendMail({
    from: 'porao404@gmail.com',
    to,
    subject,
    text,
    html
  });
  return info;
};

module.exports = { sendMail };
