const nodeMailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();    

const transporter = nodeMailer.createTransport({
    service: 'gmail',
    auth: { 
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
const port = process.env.PORT || 4400;
const sendVerificationEmail = async (email, token) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Email Verification',
        text: `Please click on the following link to verify your email: http://localhost:${port}/api/auth/verify-email?token=${token}`
    };

    await transporter.sendMail(mailOptions);
};

module.exports = {
    sendVerificationEmail
}
