import { useEffect, useState, useCallback } from "react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ExpenseForm from "../components/ExpenseForm.jsx";
import ExpenseList from "../components/ExpenseList.jsx";
import ExpenseChart from "../components/ExpenseChart.jsx";

const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function Dashboard() {
  const { user, logout, updateBudget } = useAuth();
  const [month, setMonth] = useState(currentMonth());
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);
  const [budgetInput, setBudgetInput] = useState(user?.monthlyBudget || 0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [expRes, sumRes] = await Promise.all([
        api.get("/expenses", { params: { month } }),
        api.get("/expenses/summary", { params: { month } }),
      ]);
      setExpenses(expRes.data.expenses);
      setSummary(sumRes.data);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddOrUpdate(payload) {
    if (editingExpense) {
      await api.put(`/expenses/${editingExpense._id}`, payload);
      setEditingExpense(null);
    } else {
      await api.post("/expenses", payload);
    }
    loadData();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this entry?")) return;
    await api.delete(`/expenses/${id}`);
    loadData();
  }

  async function handleBudgetSave() {
    await updateBudget(Number(budgetInput));
  }

  const budget = user?.monthlyBudget || 0;
  const remaining = budget - summary.total;
  const remainingClass = budget === 0 ? "" : remaining < 0 ? "over" : "under";

  return (
    <>
      <div className="topbar">
        <div className="brand-mark">Ledgerly</div>
        <div className="topbar-right">
          <span>{user?.name}</span>
          <button className="btn-secondary" onClick={logout}>Sign out</button>
        </div>
      </div>

      <div className="dashboard">
        <div className="ledger-header">
          <h1>Your ledger</h1>
          <input
            type="month"
            className="month-picker"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>

        <div className="stat-row">
          <div className="stat-card">
            <div className="label">Spent this month</div>
            <div className="value">{formatter.format(summary.total)}</div>
          </div>
          <div className="stat-card">
            <div className="label">Monthly budget</div>
            <div className="value" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="number"
                min="0"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                onBlur={handleBudgetSave}
                style={{
                  width: 110,
                  background: "transparent",
                  border: "none",
                  borderBottom: "1px dashed var(--border)",
                  color: "inherit",
                  fontFamily: "inherit",
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  padding: "0 0 2px",
                }}
              />
            </div>
          </div>
          <div className="stat-card">
            <div className="label">{remaining < 0 ? "Over budget by" : "Remaining"}</div>
            <div className={`value ${remainingClass}`}>
              {budget === 0 ? "—" : formatter.format(Math.abs(remaining))}
            </div>
          </div>
        </div>

        <div className="grid-two">
          <div className="panel">
            <h2>{editingExpense ? "Edit entry" : "Add an entry"}</h2>
            <ExpenseForm
              onSubmit={handleAddOrUpdate}
              editingExpense={editingExpense}
              onCancelEdit={() => setEditingExpense(null)}
            />
          </div>

          <div className="panel">
            <h2>Spending by category</h2>
            <ExpenseChart data={summary.byCategory} />
          </div>
        </div>

        <div className="panel" style={{ marginTop: 24 }}>
          <h2>Entries this month</h2>
          <ExpenseList
            expenses={expenses}
            loading={loading}
            onEdit={setEditingExpense}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </>
  );
}
