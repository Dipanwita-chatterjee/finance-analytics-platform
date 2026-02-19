const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const app = express();
const TransactionRouter = require ( "../src/routes/transactionRoutes.js");
const AuthRouter = require("../src/routes/authRoutes.js")
const budgetRouter = require("../src/routes/budgetRoutes.js")
const aiRoutes = require("../src/routes/aiRoutes.js")

// Middleware

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/budgets", budgetRouter);
app.use("/api/transactions", TransactionRouter);
app.use("/api/auth", AuthRouter);
app.use("/api/ai", aiRoutes);


// Test route
app.get("/", (req, res) => {
  res.send("Personal Finance Tracker API is running 🚀");
});

module.exports = app;
