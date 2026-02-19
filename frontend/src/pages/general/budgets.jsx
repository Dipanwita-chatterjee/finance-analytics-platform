import React, { useEffect, useState } from "react";
import axios from "../../api/axios";
import "../../themes/budgets.css";

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    monthlyLimit: ""
  });

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const res = await axios.get("/budgets");
      setBudgets(res.data);
    } catch (err) {
      console.error("Failed to fetch budgets");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/budgets", formData);
      setShowModal(false);
      setFormData({ category: "", monthlyLimit: "" });
      fetchBudgets();
    } catch (err) {
      console.error("Failed to save budget");
    }
  };

  return (
    <div className="budgets-container">
      <div className="budgets-wrapper">

        <div className="budgets-header">
          <h2>Monthly Budgets</h2>
          <button onClick={() => setShowModal(true)}>
            + Set Budget
          </button>
        </div>

        {budgets.length === 0 ? (
          <div className="empty-state">
            No budgets set yet.
          </div>
        ) : (
          <div className="budgets-grid">
            {budgets.map((b) => (
              <div className="budget-card" key={b._id}>
                <h3>{b.category}</h3>
                <p>₹{b.monthlyLimit.toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Set Monthly Budget</h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Category"
                required
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              />

              <input
                type="number"
                placeholder="Monthly Limit"
                required
                value={formData.monthlyLimit}
                onChange={(e) =>
                  setFormData({ ...formData, monthlyLimit: e.target.value })
                }
              />

              <div className="modal-actions">
                <button type="submit">Save</button>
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
  );
};

export default Budgets;
