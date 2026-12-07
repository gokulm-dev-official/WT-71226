import "./Notification.css";

function Notification({ notification, onClose }) {
  if (!notification) return null;

  const { type = "info", message } = notification;

  return (
    <div className={`notification notification-${type}`} role="alert">
      <span>{message}</span>
      <button
        type="button"
        className="notification-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        &times;
      </button>
    </div>
  );
}

export default Notification;
