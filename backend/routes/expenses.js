import express from "express";
import Expense from "../models/Expense.js";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
router.use(requireAuth);

// GET /api/expenses  (supports ?month=YYYY-MM&category=Food)
router.get("/", async (req, res) => {
  try {
    const { month, category } = req.query;
    const filter = { user: new mongoose.Types.ObjectId(req.userId) }; 

    if (category && category !== "All") filter.category = category;

    if (month) {
      const [year, mon] = month.split("-").map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 1);
      filter.date = { $gte: start, $lt: end };
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json({ expenses });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch expenses", error: err.message });
  }
});

// GET /api/expenses/summary?month=YYYY-MM
router.get("/summary", async (req, res) => {
  try {
    const { month } = req.query;
    const filter = { user: new mongoose.Types.ObjectId(req.userId) };

    if (month) {
      const [year, mon] = month.split("-").map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 1);
      filter.date = { $gte: start, $lt: end };
    }

    const byCategory = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
    ]);

    const total = byCategory.reduce((sum, c) => sum + c.total, 0);

    res.json({ total, byCategory });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch summary", error: err.message });
  }
});

// POST /api/expenses
router.post("/", async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    if (!title || amount === undefined || !category) {
      return res.status(400).json({ message: "Title, amount and category are required" });
    }
    const expense = await Expense.create({
      user: req.userId,
      title,
      amount,
      category,
      date: date || Date.now(),
      notes,
    });
    res.status(201).json({ expense });
  } catch (err) {
    res.status(500).json({ message: "Failed to create expense", error: err.message });
  }
});

// PUT /api/expenses/:id
router.put("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ expense });
  } catch (err) {
    res.status(500).json({ message: "Failed to update expense", error: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete("/:id", async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete expense", error: err.message });
  }
});

export default router;
