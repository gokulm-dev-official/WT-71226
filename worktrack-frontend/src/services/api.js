const BASE_URL = "http://localhost:8080/api";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error("Unable to connect to the server. Please make sure the backend is running on port 8080.");
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && payload.message) ||
      (typeof payload === "string" && payload.trim()) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export const fetchDashboardStats = () => request("/dashboard");

export const fetchEmployees = () => request("/employees");

export const createEmployee = (employee) =>
  request("/employees", {
    method: "POST",
    body: JSON.stringify(employee),
  });

export const updateEmployee = (id, employee) =>
  request(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(employee),
  });

export const deleteEmployee = (id) =>
  request(`/employees/${id}`, {
    method: "DELETE",
  });

export const fetchTasks = () => request("/tasks");

export const fetchRecentTasks = () => request("/tasks/recent");

export const createTask = (task) =>
  request("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });

export const updateTask = (id, task) =>
  request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(task),
  });

export const deleteTask = (id) =>
  request(`/tasks/${id}`, {
    method: "DELETE",
  });
