const db = require('../models/db');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid'); // will use uuid and slice to 36 chars



async function registerUser(req, res) {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password || !role)
    return res.status(400).json({ message: "All fields required" });

  try {
    // Check if user exists
    const [check] = await db.query(
      "SELECT id FROM Users WHERE username=? OR email=?",
      [username, email]
    );

    if (check.length > 0)
      return res.status(400).json({ message: "User already exists" });

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Save
    await db.query(
      "INSERT INTO Users (username, email, password_hash, role) VALUES (?,?,?,?)",
      [username, email, hash, role]
    );

    res.json({ message: "User registered successfully!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}


async function customerLogin(req, res){
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({message:'username and password required'});
  try{
    const [rows] = await db.query('SELECT * FROM Users WHERE (username = ? OR email = ?) AND role = ?', [username, username, 'customer']);
    if(rows.length === 0) return res.status(401).json({message:'Invalid credentials'});
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if(!match) return res.status(401).json({message:'Invalid credentials'});
    // generate 36 char token
    const token = uuidv4().replace(/-/g,'') + uuidv4().replace(/-/g,'');
    const access_token = token.slice(0,36);
    await db.query('UPDATE Users SET access_token = ? WHERE id = ?', [access_token, user.id]);
    res.json({access_token, user:{id:user.id, username:user.username, email:user.email}});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

async function bankerLogin(req, res){
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({message:'username and password required'});
  try{
    const [rows] = await db.query('SELECT * FROM Users WHERE (username = ? OR email = ?) AND role = ?', [username, username, 'banker']);
    if(rows.length === 0) return res.status(401).json({message:'Invalid credentials'});
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if(!match) return res.status(401).json({message:'Invalid credentials'});
    const token = uuidv4().replace(/-/g,'') + uuidv4().replace(/-/g,'');
    const access_token = token.slice(0,36);
    await db.query('UPDATE Users SET access_token = ? WHERE id = ?', [access_token, user.id]);
    res.json({access_token, user:{id:user.id, username:user.username, email:user.email}});
  }catch(err){
    console.error(err);
    res.status(500).json({message:'Server error'});
  }
}

module.exports = { customerLogin, bankerLogin, registerUser  };
