const Transaction = require("../models/Transaction");
const mongoose = require("mongoose");
const { Parser } = require("json2csv"); //for csv export
const Budget = require("../models/Budget");
async function getTransactions(req, res) {
  try {
    const transactions = await Transaction.find({
      user: req.user.id
    }).sort({ date: -1 });

    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function addTransaction(req, res) {
  try {
    const { title, amount, type } = req.body;

    // basic validation (VERY important for viva)
    if (!title || !amount || !type) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        message: "Type must be income or expense"
      });
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      title,
      amount,
      type
    });
    let warning = null;

if (type === "expense") {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const totalExpense = await Transaction.aggregate([
    {
      $match: {
        user: transaction.user,
        title,
        type: "expense",
        date: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" }
      }
    }
  ]);

  const budget = await Budget.findOne({
    user: transaction.user,
    category: title
  });

  if (budget && totalExpense[0]?.total > budget.monthlyLimit) {
    warning = `Budget exceeded for ${title}`;
  }
}


    res.status(201).json({
  transaction,
  warning
});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function deleteTransaction(req, res) {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found"
      });
    }

    await transaction.deleteOne();

    res.status(200).json({
      message: "Transaction deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}


const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, type, date } = req.body;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    transaction.title = title ?? transaction.title;
    transaction.amount = amount ?? transaction.amount;
    transaction.type = type ?? transaction.type;
    transaction.date = date ?? transaction.date;

    const updated = await transaction.save();

    res.status(200).json(updated);
  } catch (err) {
    console.error("Update transaction error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

async function getSummary(req, res) {
  try {
    const transactions = await Transaction.find({
      user: req.user.id
    });

    let income = 0;
    let expense = 0;

    transactions.forEach((t) => {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
    });

    res.status(200).json({
      income,
      expense,
      balance: income - expense
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getAnalytics(req, res) {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);

    const analytics = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: "$date" },
            type: "$type"
          },
          total: { $sum: "$amount" }
        }
      },
      {
        $sort: { "_id.month": 1 }
      }
    ]);

    const monthlyData = {};

    analytics.forEach(item => {
      const month = item._id.month;

      if (!monthlyData[month]) {
        monthlyData[month] = { income: 0, expense: 0 };
      }

      monthlyData[month][item._id.type] = item.total;
    });

    const response = Object.keys(monthlyData).map(month => ({
      month: Number(month),
      income: monthlyData[month].income,
      expense: monthlyData[month].expense
    }));

    res.status(200).json({
      year,
      data: response
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getCategoryAnalytics(req, res) {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year}-12-31`);

    const categoryData = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          type: "expense",
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: "$title",
          total: { $sum: "$amount" }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    res.status(200).json(categoryData);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}


async function exportTransactions(req, res) {
  try {
    const { from, to } = req.query;

    const filter = { user: req.user.id };

if (from && to) {
  //to include the full day, avoiding timezone-related data loss.
  const startDate = new Date(from);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date(to);
  endDate.setHours(23, 59, 59, 999);

  filter.date = {
    $gte: startDate,
    $lte: endDate
  };
}


    const transactions = await Transaction.find(filter).lean();

    if (!transactions.length) {
      return res.status(404).json({
        message: "No transactions found"
      });
    }

    const fields = ["title", "amount", "type", "date"];
    const parser = new Parser({ fields });
    const csv = parser.parse(transactions);

    res.header("Content-Type", "text/csv");
    res.attachment("transactions.csv");
    res.send(csv);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

async function getPrediction(req, res) {
  try {
    const now = new Date();

    const threeMonthsAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 3,
      1
    );

    const expenses = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          type: "expense",
          date: { $gte: threeMonthsAgo }
        }
      },
      {
        $group: {
          _id: { month: { $month: "$date" } },
          total: { $sum: "$amount" }
        }
      }
    ]);

    const total = expenses.reduce((sum, item) => sum + item.total, 0);

    const avg = expenses.length ? total / expenses.length : 0;

    res.status(200).json({
      predictedExpense: Math.round(avg)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}


module.exports = {
  getTransactions,
  addTransaction,
  deleteTransaction,
  updateTransaction,
  getSummary,
  getAnalytics,
  getCategoryAnalytics,
  exportTransactions,
  getPrediction
};
