const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
router.get('/register', (req, res) => {
    res.render('register');
})

router.post('/register',
      body('email').trim().isEmail(),
      body('password').trim().isLength({ min: 5 }),
      body('username').trim().isLength({ min: 3 }),
     async (req, res) => {

        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({
                errors: errors.array(),
                message: "Validation failed"
            })
        }
        const {username, email, password} = req.body;
        const hashPassword = await bcrypt.hash(password, 10); // 10 round salt
        const newUser = await userModel.create({
            username: username,
            email: email,
            password: hashPassword
        })

})

router.get('/login', (req, res) => {
    res.render('login');
})

router.post('/login',
        body('username').trim().isLength({ min: 3}),
        body('password').trim().isLength({min: 5}),
        async (req, res) => {
            const errors = validationResult(req);
            if(!errors.isEmpty()){
                return res.status(400).json({
                    errors: errors.array(),
                    message: "Validation failed"
                })
            }

    const {username, password} = req.body;
    const user = await userModel.findOne({username: username});
    if(!user){
        return res.status(400).json({message: "User not found"});
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
        return res.status(400).json({message: "Invalid password"});
    }
    const token = jwt.sign({
        id: user._id,
        username: user.username,
        email: user.email
    },
    process.env.JWT_SECRET, {expiresIn: '1h'});

    res.cookie('token', token);
    res.redirect('/linktree'); // Redirect to linktree page after successful login
})


router.post('/logout', (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'strict'
    });
    res.redirect('/user/login');
});


module.exports = router;