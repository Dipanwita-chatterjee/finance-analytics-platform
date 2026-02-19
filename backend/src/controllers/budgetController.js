const Budget = require("../models/Budget");

async function setBudget(req, res) {
  try {
    const { category, monthlyLimit } = req.body;

    if (!category || !monthlyLimit) {
      return res.status(400).json({
        message: "Category and monthly limit are required"
      });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.user.id, category },
      { monthlyLimit },
      { upsert: true, new: true }
    );

    res.status(200).json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getBudgets(req, res) {
  try {
    const budgets = await Budget.find({ user: req.user.id });
    res.status(200).json(budgets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = {
  setBudget,
  getBudgets
};
