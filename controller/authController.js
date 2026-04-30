const router = new require('express').Router()
const authService = require('../services/authService');
const bcrypt = require('bcrypt');
const saltRounds = 10;
const emailService = require('../services/emailService');
const jwt = require('jsonwebtoken');

router.post('/signup', async (req, res) => {
    try {
        const {name, email, password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({message: 'All fields are required'})
        }
        const user = await authService.getUser(email);
        if(user){
            return res.status(400).json({message: 'Email already registered.'})
        }
        bcrypt.genSalt(saltRounds, async (err, salt) => {
            bcrypt.hash(password, salt, async (err, hash) => {
                const createdUser = await authService.createUser(name, email, hash);
                let token = jwt.sign({name: createdUser.name, email: createdUser.email}, process.env.JWT_PRIVATE_KEY, { algorithm: 'HS256', expiresIn: '1h' });
                await emailService.sendVerificationEmail(email, token);
                res.status(201).json({message: 'Signup successful, Please verify your email.'});

            });
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Internal server error'})
    }
})

router.get('/verify-email', async (req, res) => {
    try {
        const {token} = req.query;
        if(!token){
            return res.status(400).json({message: 'Token is required'})
        }
        const decoded = jwt.verify(token, process.env.JWT_PRIVATE_KEY);
        if(!decoded){
            return res.status(400).json({message: 'Link has been expired or is invalid'})
        }
        const user = await authService.getUser(decoded.email);
        if(!user){
            return res.status(400).json({message: 'Invalid token'})
        }
        if(user.isverified){
            return res.status(400).json({message: 'Email already verified'})
        }
        await authService.verifyUser(decoded.email);
        res.status(200).json({message: 'Email verified successfully'})
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Internal server error'})
    }

})


router.post('/resend-verification', async (req, res) => {
    const email = req.body.email;
    try {
        const user = await authService.getUser(email); 
        if(!user){
            return res.status(400).json({message: 'User not found'})
        }
        if(user.isverified){
            return res.status(400).json({message: 'Email already verified'})
        }
        let token = jwt.sign({name: user.name, email: user.email}, process.env.JWT_PRIVATE_KEY, { algorithm: 'HS256', expiresIn: '20m' });
        await emailService.sendVerificationEmail(email, token);
        res.status(200).json({message: 'Verification email sent successfully'})
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'Internal server error'})
    }
})

module.exports = router