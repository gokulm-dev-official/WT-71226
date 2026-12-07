import { useState } from "react";
import { createEmployee, updateEmployee } from "../services/api";
import "./EmployeeForm.css";

const EMPTY_FORM = {
  name: "",
  email: "",
  department: "",
  salary: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};
  if (!form.name.trim()) {
    errors.name = "Name is required.";
  }
  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.department.trim()) {
    errors.department = "Department is required.";
  }
  const salaryNum = Number(form.salary);
  if (form.salary === "" || Number.isNaN(salaryNum) || salaryNum <= 0) {
    errors.salary = "Salary must be greater than 0.";
  }
  return errors;
}

function getInitialForm(initialEmployee) {
  if (!initialEmployee) return EMPTY_FORM;
  return {
    name: initialEmployee.name || "",
    email: initialEmployee.email || "",
    department: initialEmployee.department || "",
    salary: initialEmployee.salary ?? "",
  };
}

function EmployeeForm({
  initialEmployee = null,
  onSuccess,
  onCancel,
  onNotify,
  inModal = false,
}) {
  const isEditing = Boolean(initialEmployee);

  const [form, setForm] = useState(() => getInitialForm(initialEmployee));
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
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      salary: Number(form.salary),
    };

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateEmployee(initialEmployee.id, payload);
        onNotify?.("success", `Employee "${payload.name}" updated successfully.`);
      } else {
        await createEmployee(payload);
        setForm(EMPTY_FORM);
        onNotify?.("success", `Employee "${payload.name}" added successfully.`);
      }
      setErrors({});
      onSuccess?.();
    } catch (error) {
      onNotify?.("error", error.message || "Failed to save employee.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formContent = (
    <form className="employee-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor={inModal ? "edit-emp-name" : "add-emp-name"}>Employee Name</label>
        <input
          id={inModal ? "edit-emp-name" : "add-emp-name"}
          type="text"
          placeholder="e.g. Priya Sharma"
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
          disabled={isSubmitting}
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="form-field">
        <label htmlFor={inModal ? "edit-emp-email" : "add-emp-email"}>Email Address</label>
        <input
          id={inModal ? "edit-emp-email" : "add-emp-email"}
          type="email"
          placeholder="e.g. priya@company.com"
          value={form.email}
          onChange={(e) => handleChange("email", e.target.value)}
          disabled={isSubmitting}
        />
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>

      <div className="form-field">
        <label htmlFor={inModal ? "edit-emp-dept" : "add-emp-dept"}>Department</label>
        <input
          id={inModal ? "edit-emp-dept" : "add-emp-dept"}
          type="text"
          placeholder="e.g. Engineering"
          value={form.department}
          onChange={(e) => handleChange("department", e.target.value)}
          disabled={isSubmitting}
        />
        {errors.department && <p className="field-error">{errors.department}</p>}
      </div>

      <div className="form-field">
        <label htmlFor={inModal ? "edit-emp-salary" : "add-emp-salary"}>Salary</label>
        <input
          id={inModal ? "edit-emp-salary" : "add-emp-salary"}
          type="number"
          min="1"
          step="any"
          placeholder="e.g. 65000"
          value={form.salary}
          onChange={(e) => handleChange("salary", e.target.value)}
          disabled={isSubmitting}
        />
        {errors.salary && <p className="field-error">{errors.salary}</p>}
      </div>

      <div className="employee-form-actions">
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
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting
            ? isEditing
              ? "Saving..."
              : "Adding..."
            : isEditing
            ? "Save Changes"
            : "Add Employee"}
        </button>
      </div>
    </form>
  );

  if (inModal) {
    return formContent;
  }

  return (
    <div className="employee-form-container">
      <h2>Add New Employee</h2>
      {formContent}
    </div>
  );
}

export default EmployeeForm;
