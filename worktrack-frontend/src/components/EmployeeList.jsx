import { useMemo, useState } from "react";
import "./EmployeeList.css";

function EmployeeList({
  employees = [],
  isLoading = false,
  onEdit,
  onDelete,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("ALL");

  const departments = useMemo(() => {
    const unique = new Set(
      employees
        .map((emp) => (emp.department || "").trim())
        .filter(Boolean)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesDept =
        selectedDepartment === "ALL" ||
        (emp.department || "").trim() === selectedDepartment;
      const matchesQuery =
        !query ||
        (emp.name || "").toLowerCase().includes(query) ||
        (emp.email || "").toLowerCase().includes(query);
      return matchesDept && matchesQuery;
    });
  }, [employees, searchQuery, selectedDepartment]);

  const formatSalary = (salary) => {
    const num = Number(salary);
    if (Number.isNaN(num)) return salary;
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  };

  return (
    <section className="employee-section card">
      <div className="section-header">
        <h2>Employees ({filteredEmployees.length})</h2>

        <div className="filter-controls">
          <input
            type="search"
            className="filter-input"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search employees by name or email"
          />

          <select
            className="filter-select"
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="ALL">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">Loading employees...</div>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          No employees found yet. Add your first employee using the form above.
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="empty-state">
          No employees match your current search or department filter.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td>#{employee.id}</td>
                  <td className="emp-name-cell">{employee.name}</td>
                  <td>{employee.email}</td>
                  <td>
                    <span className="dept-pill">{employee.department}</span>
                  </td>
                  <td>{formatSalary(employee.salary)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(employee)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(employee)}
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

export default EmployeeList;
