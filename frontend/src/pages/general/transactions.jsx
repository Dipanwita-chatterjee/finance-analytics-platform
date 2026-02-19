import React, { useEffect, useState } from "react";
import axios from "../../api/axios";
import "../../themes/transactions.css";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense"
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [transactions, filterType]);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get("/transactions");
      const sorted = res.data.sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );
      setTransactions(sorted);
    } catch (err) {
      console.error("Error loading transactions");
    }
  };

  const applyFilter = () => {
    if (filterType === "all") {
      setFiltered(transactions);
    } else {
      setFiltered(transactions.filter(t => t.type === filterType));
    }
  };

  const openAddModal = () => {
    setEditing(null);
    setFormData({ title: "", amount: "", type: "expense" });
    setShowModal(true);
  };

  const openEditModal = (transaction) => {
    setEditing(transaction);
    setFormData({
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editing) {
        await axios.put(`/transactions/${editing._id}`, formData);
      } else {
        await axios.post("/transactions", formData);
      }

      setShowModal(false);
      fetchTransactions();
    } catch (err) {
      console.error("Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;

    try {
      await axios.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      console.error("Delete failed");
    }
  };

  return (
    <div className="transactions-container">
      <div className="transactions-wrapper">

      <div className="transactions-header">
        <h2>Manage Transactions</h2>

        <div className="actions">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <button onClick={openAddModal}>+ Add Transaction</button>
        </div>
      </div>

      <div className="transactions-card">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((t) => (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td style={{ textTransform: "capitalize" }}>{t.type}</td>

                <td className={t.type === "income" ? "positive" : "negative"}>
                  {t.type === "income" ? "+" : "-"} ₹{t.amount}
                </td>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => openEditModal(t)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(t._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editing ? "Edit Transaction" : "Add Transaction"}</h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Title"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />

              <input
                type="number"
                placeholder="Amount"
                required
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
              />

              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <div className="modal-actions">
                <button type="submit">
                  {editing ? "Update" : "Add"}
                </button>
                <button
                  type="button"
                  className="cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default Transactions;
