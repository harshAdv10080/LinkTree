const express = require('express');
const app = express();
const dotenv = require('dotenv');
const registerRoute = require('./routes/user.routes');
const homeRoute = require('./routes/index.routes')
const linktreeRoute = require('./routes/linktree.routes');
const connectDB = require('./config/db');
const cookieParser = require('cookie-parser');

dotenv.config();
connectDB();

app.set('view engine', 'ejs');
app.use(cookieParser());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', homeRoute);
app.use('/user', registerRoute);
app.use('/linktree', linktreeRoute);
app.listen(3000 , () => {
    console.log('Server is running on PORT: 3000');
})