import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../model/User.js";

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "User exists" });

    const hashed = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, password: hashed });
    res.json({ msg: "User registered" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.post('/saveAllUsers', async (req, res) => {
  try {
    const { id, name, email } = req.body;
    if (!id || !name || !email) {
      return res.status(400).json({ error: 'id, name, and email are required' });
    }

    const key = `user:${id}`;
    await client.hSet(key, { name, email });
    console.log(`👤 Added user: ${name} (${email})`);

    res.status(201).json({ message: 'User added successfully', id, name, email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});


// Get all users
router.get('/getAllUsers', async (req, res) => {
  try {
    const keys = await client.keys('user:*');
    const users = [];

    for (const key of keys) {
      const data = await client.hGetAll(key);
      users.push({ id: key.split(':')[1], ...data });
    }

    console.log(`📦 Returning ${users.length} users`);
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});
export default router;
