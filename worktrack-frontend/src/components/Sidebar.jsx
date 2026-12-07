import "./Sidebar.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "employees", label: "Employees" },
  { id: "tasks", label: "Tasks" },
];

function Sidebar({ activeTab, onNavigate }) {
  return (
    <aside className="sidebar">
      <h2>WorkTrack</h2>

      <nav aria-label="Main navigation">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li
              key={item.id}
              className={activeTab === item.id ? "active" : ""}
              onClick={() => onNavigate(item.id)}
            >
              <button
                type="button"
                className="sidebar-link"
                aria-current={activeTab === item.id ? "page" : undefined}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
