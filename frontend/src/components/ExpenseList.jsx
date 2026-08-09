const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) return <div className="loading-state">Loading entries…</div>;

  if (expenses.length === 0) {
    return <div className="empty-state">No entries for this month yet. Add your first one on the left.</div>;
  }

  return (
    <ul className="ledger-list">
      {expenses.map((exp) => (
        <li className="ledger-row" key={exp._id}>
          <span className="cat-dot" />
          <div className="title-block">
            <div className="title">{exp.title}</div>
            <div className="meta">{exp.category} · {formatDate(exp.date)}</div>
          </div>
          <span className="leader" />
          <span className="amount">{formatter.format(exp.amount)}</span>
          <span className="row-actions">
            <button className="icon-btn" onClick={() => onEdit(exp)} title="Edit">✎</button>
            <button className="icon-btn danger" onClick={() => onDelete(exp._id)} title="Delete">✕</button>
          </span>
        </li>
      ))}
    </ul>
  );
}
