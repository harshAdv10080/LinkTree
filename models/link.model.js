const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    url: {
        type: String,
        required: true,
    }
})

const Link = mongoose.model('link', linkSchema);
module.exports = Link;