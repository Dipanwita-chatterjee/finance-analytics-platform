const Transaction = require("../models/Transaction");
const Goal = require("../models/Goal");

const chatbotFlow = {
start: {
  message: "Hi 👋 What would you like to do?",
  options: [
    { text: "🎯 Create Saving Goal", next: "goal_create" },
    { text: "📈 Check Goal Progress", next: "goal_progress" },
    { text: "💡 Reduce Expenses Suggestion", next: "reduce_suggestion" },
    { text: "📊 View Summary", next: "summary" },
    { text: "🧠 AI Risk Score", next: "ai_risk_score" },
  ],
},


  // ================= CREATE GOAL =================

  goal_create: {
    message: "Select your saving target:",
    options: [
      { text: "₹10,000", next: "create_10k" },
      { text: "₹50,000", next: "create_50k" },
      { text: "₹1,00,000", next: "create_100k" },
      { text: "⬅ Back", next: "start" },
    ],
  },

  create_10k: async (userId) => createGoal(userId, 10000),
  create_50k: async (userId) => createGoal(userId, 50000),
  create_100k: async (userId) => createGoal(userId, 100000),

  // ================= CHECK PROGRESS =================

goal_progress: async (userId) => {
  const goal = await Goal.findOne({ user: userId, status: "active" });

  if (!goal) {
    return {
      message: "You don’t have an active goal.",
      options: [{ text: "⬅ Back", next: "start" }],
    };
  }

  const transactions = await Transaction.find({ user: userId });

  const summary = transactions.reduce(
    (acc, t) => {
      if (t.type === "income") acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const savings = summary.income - summary.expense;

  goal.savedAmount = savings;
  await goal.save();

  const percent = ((savings / goal.targetAmount) * 100).toFixed(1);

  return {
    message: `📈 Goal Progress:
Target: ₹${goal.targetAmount}
Saved: ₹${savings}
Completion: ${percent}%`,
    options: [
      { text: "🔮 Predict Completion", next: "goal_prediction" },
      { text: "⬅ Back", next: "start" },
    ],
  };
},

  // ================= GOAL PREDICTION =================
goal_prediction: async (userId) => {
  const goal = await Goal.findOne({ user: userId, status: "active" });

  if (!goal) {
    return {
      message: "No active goal found.",
      options: [{ text: "⬅ Back", next: "start" }],
    };
  }

  const transactions = await Transaction.find({ user: userId });

  const summary = transactions.reduce(
    (acc, t) => {
      if (t.type === "income") acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const monthlySaving = summary.income - summary.expense;

  if (monthlySaving <= 0) {
    return {
      message: "⚠ Currently you are not saving monthly. Improve savings first.",
      options: [{ text: "⬅ Back", next: "goal_progress" }],
    };
  }

  const remaining = goal.targetAmount - monthlySaving;
  const monthsNeeded = Math.ceil(remaining / monthlySaving);

  return {
    message: `🔮 At your current saving rate (₹${monthlySaving}/month),
You may complete your goal in approx ${monthsNeeded} month(s).`,
    options: [{ text: "⬅ Back", next: "goal_progress" }],
  };
},

  // ================= REDUCE SUGGESTION =================

reduce_suggestion: async (userId) => {
  const transactions = await Transaction.find({ user: userId, type: "expense" });

  if (!transactions.length) {
    return {
      message: "Not enough expense data yet.",
      options: [{ text: "⬅ Back", next: "start" }],
    };
  }

  const categoryMap = {};
  transactions.forEach(t => {
    categoryMap[t.title] = (categoryMap[t.title] || 0) + t.amount;
  });

  const top = Object.entries(categoryMap)
    .map(([title, total]) => ({ title, total }))
    .sort((a, b) => b.total - a.total)[0];

  return {
    message: `💡 You spend most on "${top.title}" (₹${top.total}).
Reducing this category could improve savings significantly.`,
    options: [
      { text: "📊 Show Breakdown %", next: "expense_breakdown" },
      { text: "✂ Suggest Cut Amount", next: "expense_cut_suggestion" },
      { text: "⬅ Back", next: "start" },
    ],
  };
},

  // ================= EXPENSE BREAKDOWN =================
expense_breakdown: async (userId) => {
  const transactions = await Transaction.find({ user: userId, type: "expense" });

  const totalExpense = transactions.reduce((acc, t) => acc + t.amount, 0);

  const categoryMap = {};
  transactions.forEach(t => {
    categoryMap[t.title] = (categoryMap[t.title] || 0) + t.amount;
  });

  const breakdown = Object.entries(categoryMap)
    .map(([title, total]) => ({
      title,
      percent: ((total / totalExpense) * 100).toFixed(1),
    }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5)
    .map(c => `${c.title}: ${c.percent}%`)
    .join("\n");

  return {
    message: `📊 Expense Breakdown:
${breakdown}`,
    options: [{ text: "⬅ Back", next: "reduce_suggestion" }],
  };
},

  // ================= SUGGEST CUT AMOUNT =================
  expense_cut_suggestion: async (userId) => {
  const transactions = await Transaction.find({ user: userId, type: "expense" });

  const categoryMap = {};
  transactions.forEach(t => {
    categoryMap[t.title] = (categoryMap[t.title] || 0) + t.amount;
  });

  const top = Object.entries(categoryMap)
    .map(([title, total]) => ({ title, total }))
    .sort((a, b) => b.total - a.total)[0];

  const suggestedCut = (top.total * 0.1).toFixed(0);

  return {
    message: `✂ If you reduce just 10% from "${top.title}",
You could save approx ₹${suggestedCut}.`,
    options: [{ text: "⬅ Back", next: "reduce_suggestion" }],
  };
},


  // ================= SUMMARY =================

  summary: async (userId) => {
    const transactions = await Transaction.find({ user: userId });

    const summary = transactions.reduce(
      (acc, t) => {
        if (t.type === "income") acc.income += t.amount;
        else acc.expense += t.amount;
        return acc;
      },
      { income: 0, expense: 0 }
    );

    return {
      message: `📊 Summary:
Income: ₹${summary.income}
Expense: ₹${summary.expense}
Balance: ₹${summary.income - summary.expense}`,
      options: [{ text: "⬅ Back", next: "start" }],
    };
  },

// ================= AI RISK SCORE =================
ai_risk_score: async (userId) => {
  const transactions = await Transaction.find({ user: userId });

  if (!transactions.length) {
    return {
      message: "Not enough financial data to calculate risk.",
      options: [{ text: "⬅ Back", next: "start" }],
    };
  }

  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  if (income === 0) {
    return {
      message: "Income data missing. Cannot calculate risk.",
      options: [{ text: "⬅ Back", next: "start" }],
    };
  }

  const savings = income - expense;
  const savingsRate = savings / income;

  // Category concentration
  const expenseTransactions = transactions.filter(t => t.type === "expense");

  const categoryMap = {};
  expenseTransactions.forEach(t => {
    categoryMap[t.title] = (categoryMap[t.title] || 0) + t.amount;
  });

  let topCategoryPercent = 0;
  if (expense > 0) {
    const top = Object.values(categoryMap).sort((a, b) => b - a)[0];
    topCategoryPercent = top / expense;
  }

  let riskLevel = "";
  let explanation = "";

  // Base risk
  if (savingsRate >= 0.3) {
    riskLevel = "🟢 Low Risk";
    explanation = "Strong savings habit detected.";
  } else if (savingsRate >= 0.1) {
    riskLevel = "🟡 Medium Risk";
    explanation = "Savings are moderate but could improve.";
  } else {
    riskLevel = "🔴 High Risk";
    explanation = "Very low savings rate.";
  }

  // Escalate risk if spending is concentrated
  if (topCategoryPercent > 0.5 && riskLevel === "🟢 Low Risk") {
    riskLevel = "🟡 Medium Risk";
    explanation += " High dependency on one spending category.";
  } else if (topCategoryPercent > 0.5 && riskLevel === "🟡 Medium Risk") {
    riskLevel = "🔴 High Risk";
    explanation += " Heavy concentration in one category increases financial risk.";
  }

  return {
    message: `🧠 AI Financial Risk Analysis:

Income: ₹${income}
Expense: ₹${expense}
Savings Rate: ${(savingsRate * 100).toFixed(1)}%

Risk Level: ${riskLevel}
Reason: ${explanation}`,
    options: [{ text: "⬅ Back", next: "start" }],
  };
},
};

// ================= HELPERS =================

async function createGoal(userId, amount) {
  await Goal.deleteMany({ user: userId, status: "active" });

  await Goal.create({
    user: userId,
    targetAmount: amount,
  });

  return {
    message: `🎯 Goal of ₹${amount} created successfully!`,
    options: [{ text: "📈 Check Progress", next: "goal_progress" }],
  };
}

module.exports = chatbotFlow;
