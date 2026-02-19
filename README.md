# 💰 Finance Analytics Platform

A full-stack financial management web application with authentication, analytics, forecasting, and AI-driven insights.

## 🚀 Overview

This platform allows users to:

- Register & login securely (JWT authentication via cookies)
- Track income and expenses
- Visualize financial data through interactive charts
- Manage category-based budgets
- Receive smart financial insights
- Predict future expenses
- Estimate savings goal completion
- Export transaction data (CSV)
- Interact with a guided financial chatbot
- Explore features via a frontend-only Demo Mode

Built with a scalable architecture and modern full-stack practices.

---

## 🧠 Core Features

### 🔐 Authentication
- JWT-based authentication
- Secure cookie storage
- Protected routes
- Auto-redirect on token expiration

### 📊 Dashboard
- Current balance
- Total income & expenses
- Income vs Expense graph
- Category spending graph
- Recent transactions
- Smart insights panel

### 💬 Financial Chatbot
- Guided conversation (button-based flow)
- AI Risk Score (Low / Medium / High spender)
- Category breakdown analysis
- Suggested spending cuts
- Goal prediction logic
- Monthly saving rate trend

### 📈 Analytics Page
- Multi-year filtering
- Expense forecasting
- Savings prediction
- Detailed category breakdown
- CSV export

### 🎯 Budget Management
- Category-based budgets
- Overspending detection
- Dashboard warning integration

### 🧪 Demo Mode
- Frontend-only version
- Local state simulation
- Resets on refresh
- Designed for presentation without backend

---

## 🛠 Tech Stack

Frontend:
- React
- Charting library (e.g. Recharts / Chart.js)
- Modern CSS (responsive layout)

Backend:
- Node.js
- Express
- MongoDB
- JWT Authentication
- RESTful APIs

---

## 🏗 Architecture Highlights

- Modular route structure
- Controller-service separation
- User-based data isolation
- Scalable state management
- Dynamic insight generation
- Forecasting logic using transaction trends

---

## 📦 Installation

### Backend

```bash
cd backend
npm install
npm run dev

### Frontend 

```bash
cd frontend
npm install
npm run dev
## 📌 Future Improvements

Role-based access

Advanced ML-based spending prediction

Email notifications

Financial goal auto-optimization

Cloud deployment pipeline