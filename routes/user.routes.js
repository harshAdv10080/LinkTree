const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// GET REGISTER PAGE
router.get('/register', (req, res) => {
    res.render('register');
});

// POST REGISTER
router.post('/register',
    body('email').trim().isEmail(),
    body('password').trim().isLength({ min: 5 }),
    body('username').trim().isLength({ min: 3 }),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array(),
                message: "Validation failed"
            });
        }

        try {
            const { username, email, password } = req.body;

            // Check if user already exists
            const existingUser = await userModel.findOne({ username });
            if (existingUser) {
                return res.status(400).send("Username already exists");
            }

            const hashPassword = await bcrypt.hash(password, 10);

            const newUser = await userModel.create({
                username,
                email,
                password: hashPassword
            });

            const token = jwt.sign({
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }, process.env.JWT_SECRET, { expiresIn: '1h' });

            res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });
            res.redirect('/linktree'); // success
        } catch (err) {
            console.error("Register Error:", err);
            res.status(500).send("Server error");
        }
    }
);

// GET LOGIN PAGE
router.get('/login', (req, res) => {
    res.render('login');
});

// POST LOGIN
router.post('/login',
    body('username').trim().isLength({ min: 3 }),
    body('password').trim().isLength({ min: 5 }),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array(),
                message: "Validation failed"
            });
        }

        try {
            const { username, password } = req.body;
            const user = await userModel.findOne({ username });

            if (!user) {
                return res.status(400).send("User not found");
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).send("Invalid password");
            }

            const token = jwt.sign({
                id: user._id,
                username: user.username,
                email: user.email
            }, process.env.JWT_SECRET, { expiresIn: '1h' });

            res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });
            res.redirect('/linktree');
        } catch (err) {
            console.error("Login Error:", err);
            res.status(500).send("Server error");
        }
    }
);

// POST LOGOUT
router.post('/logout', (req, res) => {
    res.clearCookie('token', { httpOnly: true, sameSite: 'strict' });
    res.redirect('/user/login');
});

module.exports = router;
