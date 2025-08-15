const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const linkModel = require('../models/link.model');
const authMiddleware = require('../middlewares/auth');

// SHOW LINKTREE PAGE WITH ALL LINKS
router.get('/', authMiddleware ,async (req, res) => {
    try {
        const links = await linkModel.find();
        res.render('linktree', { links });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// ADD NEW LINK
router.post('/add', authMiddleware,
    body('name').trim().isLength({ min: 1 }).withMessage("Name is required"),
    body('url').trim().isURL().withMessage("Valid URL is required"),
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array(),
                    message: "Validation failed"
                });
            }

            const { name, url } = req.body;

            const newLink = new linkModel({ name, url });
            await newLink.save();

            res.redirect('/linktree'); // go back to linktree page
        } catch (err) {
            console.error(err);
            res.status(500).send('Server Error');
        }
    }
);

// DELETE LINK
router.post('/delete/:id', authMiddleware, async (req, res) => {
    try {
        await linkModel.findByIdAndDelete(req.params.id);
        res.redirect('/linktree'); // After deleting, go back to LinkTree page
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
