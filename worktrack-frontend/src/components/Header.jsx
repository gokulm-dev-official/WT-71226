import "./Header.css";

const PAGE_TITLES = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Welcome back! Here is your overview.",
  },
  employees: {
    title: "Employees",
    subtitle: "Manage employee profiles, departments, and salaries.",
  },
  tasks: {
    title: "Tasks",
    subtitle: "Assign, track, and update team tasks.",
  },
};

function Header({ activeTab = "dashboard" }) {
  const { title, subtitle } = PAGE_TITLES[activeTab] || PAGE_TITLES.dashboard;

  return (
    <header className="header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="user-profile">
        <span>GM</span>
        <div>
          <h4>Manager</h4>
          <p>Administrator</p>
        </div>
      </div>
    </header>
  );
}

export default Header;
