import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../api/axios";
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
import "../../themes/dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [analytics, setAnalytics] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState([]);
  const [insights, setInsights] = useState([]);

  const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const year = new Date().getFullYear();

      const [summaryRes, analyticsRes, transactionsRes, insightRes] =
        await Promise.all([
          axios.get("/transactions/summary"),
          axios.get(`/transactions/analytics?year=${year}`),
          axios.get("/transactions"),
          axios.get("/ai/insights")
        ]);

      setSummary(summaryRes.data);

const formattedAnalytics = analyticsRes.data.data.map((item) => {
  const net = item.income - item.expense;

  return {
    month: new Date(year, item.month - 1).toLocaleString("default", {
      month: "short"
    }),
    income: item.income,
    expense: item.expense,
    net
  };
});


      setAnalytics(formattedAnalytics);
      setTransactions(transactionsRes.data.slice(0, 5));
      setInsights(insightRes.data?.insights || []);

      generateExpenseBreakdown(transactionsRes.data);

    } catch (err) {
      console.error("Dashboard load error:", err);
    }
  };

  const generateExpenseBreakdown = (data) => {
    const expenseData = data.filter((t) => t.type === "expense");

    const grouped = expenseData.reduce((acc, curr) => {
      acc[curr.title] = (acc[curr.title] || 0) + curr.amount;
      return acc;
    }, {});

    const result = Object.keys(grouped).map((key) => ({
      name: key,
      value: grouped[key]
    }));

    setExpenseBreakdown(result);
  };



  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h2>Overview</h2>
          <p>Welcome back, User!</p>
          <p>Here is the summary of your financial data</p>
        </div>

      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <h4>Total Income</h4>
          <h2>₹{summary.income}</h2>
        </div>

        <div className="summary-card">
          <h4>Total Expense</h4>
          <h2>₹{summary.expense}</h2>
        </div>

        <div className="summary-card">
          <h4>Total Savings</h4>
          <h2>₹{summary.balance}</h2>
        </div>
      </div>
      <div className="summary-action">
  <button
    className="manage-btn"
    onClick={() => navigate("/transactions")}
  >
    Manage Transactions
  </button>
</div>


      {/* Charts */}
      <div className="middle-grid">

        <div className="card large-card">
          <h3>Cash Flow</h3>
         <ResponsiveContainer width="100%" height={250}>
  <AreaChart data={analytics}>
    <defs>
      <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
      </linearGradient>

      <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
      </linearGradient>

      <linearGradient id="net" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
      </linearGradient>
    </defs>

    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />

    <Area
      type="monotone"
      dataKey="income"
      stroke="#2563eb"
      fill="url(#income)"
    />

    <Area
      type="monotone"
      dataKey="expense"
      stroke="#ef4444"
      fill="url(#expense)"
    />

    <Area
      type="monotone"
      dataKey="net"
      stroke="#10b981"
      fill="url(#net)"
    />
  </AreaChart>
</ResponsiveContainer>

        </div>

        <div className="card">
          <h3>Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={expenseBreakdown}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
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

      {/* Transactions Table */}
      <div className="card transaction-card">
        <h3>Recent Transactions</h3>

        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((t) => (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td>{t.type}</td>
                <td className={t.type === "income" ? "positive" : "negative"}>
                  {t.type === "income" ? "+" : "-"} ₹{t.amount}
                </td>
                <td>
                  {new Date(t.date).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Floating AI Bot */}
      <div
        className="chatbot-button"
        onClick={() => navigate("/chat")}
      >
        🤖
      </div>

{insights.length > 0 && (
  <div className="insight-bubble">
    <h4>AI Insights</h4>
    <ul>
      {insights.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  </div>
)}


    </div>
  );
};

export default Dashboard;
