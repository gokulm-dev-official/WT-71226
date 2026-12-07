import { useState } from "react";
import { createTask, updateTask } from "../services/api";
import "./TaskForm.css";

const EMPTY_TASK = {
  title: "",
  description: "",
  employeeId: "",
  status: "PENDING",
};

const TASK_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

function validate(form) {
  const errors = {};
  if (!form.title.trim()) {
    errors.title = "Task title is required.";
  }
  if (!form.employeeId) {
    errors.employeeId = "Please select an assigned employee.";
  }
  if (!form.status) {
    errors.status = "Task status is required.";
  }
  return errors;
}

function getInitialTask(initialTask) {
  if (!initialTask) return EMPTY_TASK;
  return {
    title: initialTask.title || "",
    description: initialTask.description || "",
    employeeId: initialTask.assignedEmployee?.id
      ? String(initialTask.assignedEmployee.id)
      : "",
    status: initialTask.status || "PENDING",
  };
}

function TaskForm({
  employees = [],
  initialTask = null,
  onSuccess,
  onCancel,
  onNotify,
  inModal = false,
}) {
  const isEditing = Boolean(initialTask);

  const [form, setForm] = useState(() => getInitialTask(initialTask));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      assignedEmployee: { id: Number(form.employeeId) },
    };

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateTask(initialTask.id, payload);
        onNotify?.("success", `Task "${payload.title}" updated successfully.`);
      } else {
        await createTask(payload);
        setForm(EMPTY_TASK);
        onNotify?.("success", `Task "${payload.title}" created successfully.`);
      }
      setErrors({});
      onSuccess?.();
    } catch (error) {
      onNotify?.("error", error.message || "Failed to save task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formContent = (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor={inModal ? "edit-task-title" : "add-task-title"}>Task Title</label>
        <input
          id={inModal ? "edit-task-title" : "add-task-title"}
          type="text"
          placeholder="e.g. Prepare Q4 report"
          value={form.title}
          onChange={(e) => handleChange("title", e.target.value)}
          disabled={isSubmitting}
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-field">
        <label htmlFor={inModal ? "edit-task-employee" : "add-task-employee"}>
          Assign Employee
        </label>
        <select
          id={inModal ? "edit-task-employee" : "add-task-employee"}
          value={form.employeeId}
          onChange={(e) => handleChange("employeeId", e.target.value)}
          disabled={isSubmitting || employees.length === 0}
        >
          <option value="">
            {employees.length === 0 ? "No employees available" : "Select an employee"}
          </option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name} ({emp.department})
            </option>
          ))}
        </select>
        {errors.employeeId && <p className="field-error">{errors.employeeId}</p>}
      </div>

      <div className="form-field">
        <label htmlFor={inModal ? "edit-task-status" : "add-task-status"}>Status</label>
        <select
          id={inModal ? "edit-task-status" : "add-task-status"}
          value={form.status}
          onChange={(e) => handleChange("status", e.target.value)}
          disabled={isSubmitting}
        >
          {TASK_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {errors.status && <p className="field-error">{errors.status}</p>}
      </div>

      <div className="form-field task-form-full">
        <label htmlFor={inModal ? "edit-task-desc" : "add-task-desc"}>Description</label>
        <textarea
          id={inModal ? "edit-task-desc" : "add-task-desc"}
          rows="3"
          placeholder="Describe the task details (optional)..."
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <div className="task-form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || employees.length === 0}
        >
          {isSubmitting
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
            ? "Save Changes"
            : "Create Task"}
        </button>
      </div>
    </form>
  );

  if (inModal) {
    return formContent;
  }

  return (
    <div className="task-form-container">
      <h2>Create New Task</h2>
      {employees.length === 0 && (
        <p className="task-form-hint">
          Add at least one employee before creating a task.
        </p>
      )}
      {formContent}
    </div>
  );
}

export default TaskForm;
