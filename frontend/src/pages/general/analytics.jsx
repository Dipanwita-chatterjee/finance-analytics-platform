import React, { useEffect, useState } from "react";
import axios from "../../api/axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
  Legend
} from "recharts";

import "../../themes/analytics.css";

const Analytics = () => {
  const currentYear = new Date().getFullYear();

  const [year, setYear] = useState(currentYear);
  const [summary, setSummary] = useState({
    income: 0,
    expense: 0,
    balance: 0
  });
  const [analytics, setAnalytics] = useState([]);
  const [categories, setCategories] = useState([]);
  const [prediction, setPrediction] = useState(0);
  const [showExport, setShowExport] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");


  const COLORS = ["#2563eb", "#10b981", "#06b6d4", "#f59e0b", "#8b5cf6"];

  useEffect(() => {
    fetchData();
  }, [year]);

  const fetchData = async () => {
    try {
      const [summaryRes, analyticsRes, categoryRes, predRes] =
        await Promise.all([
          axios.get("/transactions/summary"),
          axios.get(`/transactions/analytics?year=${year}`),
          axios.get(`/transactions/categories?year=${year}`),
          axios.get("/transactions/prediction")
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

      const formattedCategories = categoryRes.data.map((item) => ({
        name: item._id,
        value: item.total
      }));

      setCategories(formattedCategories);
      setPrediction(predRes.data.predictedExpense);

    } catch (err) {
      console.error("Analytics load error:", err);
    }
  };

  const formatCurrency = (val) =>
    `₹${Number(val).toLocaleString("en-IN")}`;

  /* ✅ CSV EXPORT */
  const exportCSV = async () => {
  if (!fromDate || !toDate) {
    alert("Please select both dates");
    return;
  }

  try {
    const response = await axios.get(
      `/transactions/export?from=${fromDate}&to=${toDate}`,
      { responseType: "blob" }
    );

    const blob = new Blob([response.data], {
      type: "text/csv"
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `transactions-${fromDate}-to-${toDate}.csv`
    );

    document.body.appendChild(link);
    link.click();
    link.remove();

    setShowExport(false);
    setFromDate("");
    setToDate("");

  } catch (error) {
    console.error("Export failed:", error);
    alert("Export failed");
  }
};


  return (
    <div className="analytics-container">

      {/* HEADER */}
      <div className="analytics-header">
        <div>
          <h2>Financial Analytics</h2>
        </div>

        <div className="header-actions">
          <select
            className="year-selector"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            {[...Array(5)].map((_, i) => {
              const y = currentYear - i;
              return <option key={y}>{y}</option>;
            })}
          </select>

          <button
  className="export-btn"
  onClick={() => setShowExport(true)}
>
  Export CSV
</button>

        </div>
      </div>

      {/* KPI GRID */}
      <div className="kpi-grid">

        <div className="kpi-card">
          <h4>Total Income (YTD)</h4>
          <h2 className="income">
            {formatCurrency(summary.income)}
          </h2>
        </div>

        <div className="kpi-card">
          <h4>Total Expense (YTD)</h4>
          <h2 className="expense">
            {formatCurrency(summary.expense)}
          </h2>
        </div>

        <div className="kpi-card">
          <h4>Net Savings</h4>
          <h2>{formatCurrency(summary.balance)}</h2>
        </div>

        <div className="kpi-card">
          <h4>Avg Monthly Expense</h4>
          <h2>
            {formatCurrency(
              analytics.length
                ? analytics.reduce((s, m) => s + m.expense, 0) /
                  analytics.length
                : 0
            )}
          </h2>
        </div>

        <div className="kpi-card prediction-card">
          <h4>Predicted Next Month</h4>
          <h2>{formatCurrency(prediction)}</h2>
        </div>

      </div>

      {/* CHART GRID */}
      <div className="chart-grid">

        {/* Income vs Expense */}
        <div className="card large-card">
          <h3>Income vs Expense Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analytics}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>

                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>

              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v) => formatCurrency(v)} />

              <Area
                type="monotone"
                dataKey="income"
                stroke="#2563eb"
                fill="url(#incomeGrad)"
              />

              <Area
                type="monotone"
                dataKey="expense"
                stroke="#10b981"
                fill="url(#expenseGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="card">
          <h3>Expense by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categories}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
              >
                {categories.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Net Trend */}
        <div className="card">
          <h3>Net Savings Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analytics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Line
                type="monotone"
                dataKey="net"
                stroke="#06b6d4"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Comparison */}
        <div className="card">
          <h3>Monthly Comparison</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analytics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="income" fill="#2563eb" />
              <Bar dataKey="expense" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
      {/* EXPORT MODAL */}
{showExport && (
  <div className="modal-overlay">
    <div className="modal">
      <h3>Export Transactions</h3>

      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
      />

      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
      />

      <div className="modal-actions">
        <button onClick={exportCSV}>Download</button>
        <button onClick={() => setShowExport(false)}>
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default Analytics;
