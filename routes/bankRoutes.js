import express from "express";
import User from "../model/User.js";
import Transaction from "../model/transaction.js";
import { protect } from "../middlewear/authMiddlewear.js";

const router = express.Router();

// Deposit
router.post("/deposit", protect, async (req, res) => {
  const { amount } = req.body;
  const user = await User.findById(req.user);
  user.balance += amount;
  await user.save();
  await Transaction.create({ userId: req.user, type: "deposit", amount });
  res.json({ balance: user.balance });
});

// Withdraw
router.post("/withdraw", protect, async (req, res) => {
  const { amount } = req.body;
  const user = await User.findById(req.user);
  if (user.balance < amount) return res.status(400).json({ msg: "Insufficient funds" });

  user.balance -= amount;
  await user.save();
  await Transaction.create({ userId: req.user, type: "withdraw", amount });
  res.json({ balance: user.balance });
});

// Balance
router.get("/balance", protect, async (req, res) => {
  const user = await User.findById(req.user);
  res.json({ balance: user.balance });
});

// Transaction history
router.get("/transactions", protect, async (req, res) => {
  const tx = await Transaction.find({ userId: req.user }).sort({ date: -1 });
  res.json(tx);
});

export default router;
