const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const chatbotFlow = require("../utils/chatbotFlows");


async function getAIInsights(req, res) {
  try {
    const userId = req.user.id;

    const now = new Date();
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(now.getMonth() - 3);

    const transactions = await Transaction.find({
      user: userId,
      date: { $gte: threeMonthsAgo }
    });

    if (!transactions.length) {
      return res.status(200).json({
        insights: ["Not enough data to generate insights"]
      });
    }

    let income = 0;
    let expense = 0;
    const categoryExpense = {};

    transactions.forEach(t => {
      if (t.type === "income") {
        income += t.amount;
      } else {
        expense += t.amount;
        categoryExpense[t.title] =
          (categoryExpense[t.title] || 0) + t.amount;
      }
    });

    const insights = [];

    // Insight 1: Savings trend
    if (expense > income) {
      insights.push("Your expenses exceed your income. Consider reducing discretionary spending.");
    } else {
      insights.push("You are saving money consistently. Good financial discipline.");
    }

    // Insight 2: Highest spending category
    const topCategory = Object.entries(categoryExpense)
      .sort((a, b) => b[1] - a[1])[0];

    if (topCategory) {
      insights.push(
        `Your highest spending category is ${topCategory[0]} with total expense of ₹${topCategory[1]}.`
      );
    }

    // Insight 3: Budget violations
    const budgets = await Budget.find({ user: userId });

    budgets.forEach(budget => {
      if (categoryExpense[budget.category] > budget.monthlyLimit) {
        insights.push(
          `You are overspending on ${budget.category}. Budget limit exceeded.`
        );
      }
    });

    // Insight 4: Expense ratio
    const expenseRatio = ((expense / income) * 100).toFixed(2);

    if (expenseRatio > 80) {
      insights.push("Your expense-to-income ratio is high. Try improving savings.");
    }

    res.status(200).json({ insights });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}


//chatbot experience

async function chatWithBot(req, res) {
  try {
    const { nodeId } = req.body;
    const userId = req.user.id;

    const currentNode = nodeId || "start";
    const step = chatbotFlow[currentNode];

    if (!step) {
      return res.json(chatbotFlow["start"]);
    }

    if (typeof step === "function") {
      const response = await step(userId);
      return res.json(response);
    }

    return res.json(step);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
}


module.exports = {
  getAIInsights,
  chatWithBot
};
