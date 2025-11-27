const db = require('../models/db');

async function authMiddleware(req, res, next){
  const header = req.headers['authorization'];
  if(!header) return res.status(401).json({message:'Authorization header missing'});
  const token = header.replace('Bearer ','');
  try{
    const [rows] = await db.query('SELECT * FROM Users WHERE access_token = ?', [token]);
    if(rows.length === 0) return res.status(401).json({message:'Invalid token'});
    req.user = rows[0];
    next();
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function getTransactions(req, res){
  try{
    const userId = req.user.id;
    const [transactions] = await db.query('SELECT * FROM Accounts WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    // calculate available balance
    let balance = 0;
    transactions.forEach(t => {
      if(t.type === 'deposit') balance += parseFloat(t.amount);
      else balance -= parseFloat(t.amount);
    });
    res.json({transactions, balance});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function deposit(req, res){
  try{
    const userId = req.user.id;
    const { amount } = req.body;
    const a = parseFloat(amount);
    if(isNaN(a) || a <= 0) return res.status(400).json({message:'Invalid amount'});
    await db.query('INSERT INTO Accounts (user_id, type, amount, note) VALUES (?,?,?,?)', [userId, 'deposit', a, 'Customer deposit']);
    res.json({message:'Deposit successful'});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function withdraw(req, res){
  try{
    const userId = req.user.id;
    const { amount } = req.body;
    const a = parseFloat(amount);
    if(isNaN(a) || a <= 0) return res.status(400).json({message:'Invalid amount'});
    // calculate balance
    const [transactions] = await db.query('SELECT * FROM Accounts WHERE user_id = ?', [userId]);
    let balance = 0;
    transactions.forEach(t => {
      if(t.type === 'deposit') balance += parseFloat(t.amount);
      else balance -= parseFloat(t.amount);
    });
    if(a > balance) return res.status(400).json({message:'Insufficient Funds'});
    await db.query('INSERT INTO Accounts (user_id, type, amount, note) VALUES (?,?,?,?)', [userId, 'withdraw', a, 'Customer withdrawal']);
    res.json({message:'Withdrawal successful'});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

module.exports = { authMiddleware, getTransactions, deposit, withdraw };
