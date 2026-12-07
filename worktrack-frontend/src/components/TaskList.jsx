import { useMemo, useState } from "react";
import StatusBadge from "./StatusBadge";
import "./TaskList.css";

function TaskList({
  tasks = [],
  isLoading = false,
  onEdit,
  onDelete,
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredTasks = useMemo(() => {
    if (statusFilter === "ALL") return tasks;
    return tasks.filter(
      (task) => (task.status || "").toUpperCase() === statusFilter
    );
  }, [tasks, statusFilter]);

  return (
    <section className="task-section card">
      <div className="section-header">
        <h2>Tasks ({filteredTasks.length})</h2>

        <div className="filter-controls">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter tasks by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          No tasks created yet. Create a task using the form above.
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          No tasks match the selected status filter.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="task-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Description</th>
                <th>Assigned Employee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td>#{task.id}</td>
                  <td className="task-title-cell">{task.title}</td>
                  <td className="task-desc-cell">
                    {task.description || <span className="muted-text">No description</span>}
                  </td>
                  <td>
                    {task.assignedEmployee
                      ? `${task.assignedEmployee.name} (${task.assignedEmployee.department})`
                      : "Unassigned"}
                  </td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(task)}
                      >
                        Delete
                      </button>
                    </div>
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

export default TaskList;
