const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();

const authRouter = require('./routes/auth.routes');
const interviewRouter = require("./routes/interview.routes");

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/interview', interviewRouter);

module.exports = app;