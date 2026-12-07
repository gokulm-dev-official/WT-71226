import StatusBadge from "./StatusBadge";
import "./RecentTasks.css";

function RecentTasks({ tasks = [], isLoading = false, onViewAll }) {
  return (
    <section className="card recent-tasks-section">
      <div className="section-header">
        <h2>Recent Tasks</h2>
        {onViewAll && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onViewAll}
          >
            View All Tasks
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="loading-state">Loading recent tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          No tasks yet. Go to Tasks to create and assign your first task.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="recent-tasks-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Task Title</th>
                <th>Assigned To</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>#{task.id}</td>
                  <td className="recent-task-title">{task.title}</td>
                  <td>
                    {task.assignedEmployee
                      ? task.assignedEmployee.name
                      : "Unassigned"}
                  </td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RecentTasks;
