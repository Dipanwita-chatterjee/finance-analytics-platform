import { Routes, Route } from "react-router-dom";
import Landing from "./pages/general/landing";
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import Dashboard from "./pages/general/dashboard";
import Demo from "./pages/general/demo"
import Transactions  from "./pages/general/transactions";
import Budgets from "./pages/general/budgets";
import Analytics from "./pages/general/analytics";
import ChatPage from "./pages/general/chat";
import Layout from "./pages/components/layout";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/budgets" element={<Budgets />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/chat" element={<ChatPage />} />
      </Route>
      <Route path="/demo" element={<Demo />}/>
    </Routes>
  );
}

export default AppRoutes;
