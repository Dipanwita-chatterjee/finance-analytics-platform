import React, { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import "../../themes/demo.css";

const Demo = () => {
  const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  const [transactions, setTransactions] = useState([
    { id: 1, title: "Salary", type: "income", amount: 60000 },
    { id: 2, title: "Rent", type: "expense", amount: 18000 },
    { id: 3, title: "Food", type: "expense", amount: 9000 },
    { id: 4, title: "Freelance", type: "income", amount: 15000 }
  ]);

  const [form, setForm] = useState({
    title: "",
    type: "expense",
    amount: ""
  });

  // Calculations
  const income = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const expense = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const balance = income - expense;

  const savingsRate = income ? balance / income : 0;

  const riskLevel =
    savingsRate < 0.1
      ? "High"
      : savingsRate < 0.3
      ? "Medium"
      : "Low";

  // Expense Breakdown
  const expenseBreakdown = useMemo(() => {
    const grouped = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        grouped[t.title] = (grouped[t.title] || 0) + t.amount;
      });

    return Object.keys(grouped).map((key) => ({
      name: key,
      value: grouped[key]
    }));
  }, [transactions]);

  // Fake monthly trend
  const monthlyData = [
    { month: "Jan", income: income * 0.8, expense: expense * 0.7 },
    { month: "Feb", income: income * 0.9, expense: expense * 0.85 },
    { month: "Mar", income: income, expense }
  ];

  const addTransaction = () => {
    if (!form.title || !form.amount) return;

    setTransactions((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: form.title,
        type: form.type,
        amount: Number(form.amount)
      }
    ]);

    setForm({ title: "", type: "expense", amount: "" });
  };

  const insight =
    riskLevel === "High"
      ? "⚠ Your savings rate is critically low. Reduce discretionary spending."
      : riskLevel === "Medium"
      ? "⚖ Moderate savings. Cutting 10% expenses improves stability."
      : "✅ Strong financial health detected.";

  return (
    <div className="demo-dashboard-container">

      <div className="demo-badge">Demo Mode — Resets on Refresh</div>

      {/* Summary */}
      <div className="demo-summary-grid">
        <div className="demo-card">
          <h4>Total Income</h4>
          <h2>₹{income}</h2>
        </div>

        <div className="demo-card">
          <h4>Total Expense</h4>
          <h2>₹{expense}</h2>
        </div>

        <div className="demo-card highlight">
          <h4>Net Savings</h4>
          <h2>₹{balance}</h2>
        </div>

        <div className={`demo-card risk-${riskLevel.toLowerCase()}`}>
          <h4>AI Risk Score</h4>
          <h2>{riskLevel}</h2>
        </div>
      </div>

      {/* Add Transaction */}
      <div className="demo-card">
        <h3>Add Transaction</h3>

        <div className="form-row">
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
          />

          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value })
            }
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) =>
              setForm({ ...form, amount: e.target.value })
            }
          />

          <button onClick={addTransaction}>
            Add
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="demo-middle-grid">

        <div className="demo-card large">
          <h3>Cash Flow Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="income" stroke="#2563eb" fill="#2563eb33" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#ef444433" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="demo-card">
          <h3>Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={expenseBreakdown}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
              >
                {expenseBreakdown.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* AI Insight */}
      <div className="demo-card insight-card">
        <h3>AI Insight</h3>
        <p>{insight}</p>
      </div>

      {/* Locked Feature */}
      <div className="locked-overlay">
        🔒 Goal Forecasting & Personalized Planning available after login
      </div>

    </div>
  );
};

export default Demo;
