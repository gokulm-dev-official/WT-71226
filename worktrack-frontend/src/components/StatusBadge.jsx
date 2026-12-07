import "./StatusBadge.css";

const STATUS_LABELS = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

function StatusBadge({ status }) {
  const normalized = (status || "PENDING").toUpperCase();
  const label = STATUS_LABELS[normalized] || normalized;

  return (
    <span className={`status-badge status-${normalized.toLowerCase()}`}>
      {label}
    </span>
  );
}

export default StatusBadge;
