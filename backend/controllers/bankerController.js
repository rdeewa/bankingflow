const db = require('../models/db');

async function authMiddleware(req, res, next){
  const header = req.headers['authorization'];
  if(!header) return res.status(401).json({message:'Authorization header missing'});
  const token = header.replace('Bearer ','');
  try{
    const [rows] = await db.query('SELECT * FROM Users WHERE access_token = ?', [token]);
    if(rows.length === 0) return res.status(401).json({message:'Invalid token'});
    if(rows[0].role !== 'banker') return res.status(403).json({message:'Not a banker'});
    req.user = rows[0];
    next();
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function listAccounts(req, res){
  try{
    const [users] = await db.query("SELECT id, username, email, created_at FROM Users WHERE role = 'customer'");
    // also include balance for each user
    for(const u of users){
      const [tx] = await db.query('SELECT * FROM Accounts WHERE user_id = ?', [u.id]);
      let balance = 0;
      tx.forEach(t => {
        if(t.type === 'deposit') balance += parseFloat(t.amount);
        else balance -= parseFloat(t.amount);
      });
      u.balance = balance;
    }
    res.json({users});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function getUserTransactions(req, res){
  try{
    const userId = req.params.userId;
    const [transactions] = await db.query('SELECT * FROM Accounts WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    res.json({transactions});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

module.exports = { authMiddleware, listAccounts, getUserTransactions };
