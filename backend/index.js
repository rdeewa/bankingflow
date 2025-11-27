const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./models/db');
const authController = require('./controllers/authController');
const customerController = require('./controllers/customerController');
const bankerController = require('./controllers/bankerController');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.post('/auth/customer/login', authController.customerLogin);
app.post('/auth/banker/login', authController.bankerLogin);
app.post("/auth/register", authController.registerUser);

// Customer routes (require Authorization header)
app.get('/transactions', customerController.authMiddleware, customerController.getTransactions);
app.post('/transactions/deposit', customerController.authMiddleware, customerController.deposit);
app.post('/transactions/withdraw', customerController.authMiddleware, customerController.withdraw);

// Banker routes (require Authorization header)
app.get('/banker/accounts', bankerController.authMiddleware, bankerController.listAccounts);
app.get('/banker/accounts/:userId/transactions', bankerController.authMiddleware, bankerController.getUserTransactions);

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log('Server running on port', PORT));
