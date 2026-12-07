import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatCard from "./components/StatCard";
import EmployeeForm from "./components/EmployeeForm";
import EmployeeList from "./components/EmployeeList";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import RecentTasks from "./components/RecentTasks";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";
import Notification from "./components/Notification";
import {
  deleteEmployee,
  deleteTask,
  fetchDashboardStats,
  fetchEmployees,
  fetchRecentTasks,
  fetchTasks,
} from "./services/api";
import "./App.css";

const INITIAL_STATS = {
  totalEmployees: 0,
  totalTasks: 0,
  pendingTasks: 0,
  inProgressTasks: 0,
  completedTasks: 0,
};

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);

  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const [notification, setNotification] = useState(null);

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);

  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const [isDeleting, setIsDeleting] = useState(false);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 4500);
    return () => clearTimeout(timer);
  }, [notification]);

  const loadDashboard = useCallback(async () => {
    setIsLoadingDashboard(true);
    setDashboardError("");
    try {
      const [statsData, recentData] = await Promise.all([
        fetchDashboardStats(),
        fetchRecentTasks(),
      ]);
      setStats(statsData || INITIAL_STATS);
      setRecentTasks(Array.isArray(recentData) ? recentData : []);
    } catch (error) {
      setDashboardError(error.message || "Failed to load dashboard data.");
    } finally {
      setIsLoadingDashboard(false);
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    setIsLoadingEmployees(true);
    try {
      const data = await fetchEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      showNotification("error", error.message || "Failed to fetch employees.");
    } finally {
      setIsLoadingEmployees(false);
    }
  }, [showNotification]);

  const loadTasks = useCallback(async () => {
    setIsLoadingTasks(true);
    try {
      const data = await fetchTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      showNotification("error", error.message || "Failed to fetch tasks.");
    } finally {
      setIsLoadingTasks(false);
    }
  }, [showNotification]);

  useEffect(() => {
    let active = true;

    Promise.all([fetchDashboardStats(), fetchRecentTasks()])
      .then(([statsData, recentData]) => {
        if (!active) return;
        setStats(statsData || INITIAL_STATS);
        setRecentTasks(Array.isArray(recentData) ? recentData : []);
      })
      .catch((error) => {
        if (!active) return;
        setDashboardError(error.message || "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setIsLoadingDashboard(false);
      });

    fetchEmployees()
      .then((data) => {
        if (active) setEmployees(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (active) showNotification("error", error.message || "Failed to fetch employees.");
      })
      .finally(() => {
        if (active) setIsLoadingEmployees(false);
      });

    fetchTasks()
      .then((data) => {
        if (active) setTasks(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (active) showNotification("error", error.message || "Failed to fetch tasks.");
      })
      .finally(() => {
        if (active) setIsLoadingTasks(false);
      });

    return () => {
      active = false;
    };
  }, [showNotification]);

  const handleEmployeeMutated = async () => {
    await Promise.all([loadEmployees(), loadDashboard()]);
  };

  const handleTaskMutated = async () => {
    await Promise.all([loadTasks(), loadDashboard()]);
  };

  const handleConfirmDeleteEmployee = async () => {
    if (!deletingEmployee || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteEmployee(deletingEmployee.id);
      showNotification(
        "success",
        `Employee "${deletingEmployee.name}" deleted successfully.`
      );
      setDeletingEmployee(null);
      await handleEmployeeMutated();
    } catch (error) {
      showNotification("error", error.message || "Failed to delete employee.");
      setDeletingEmployee(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmDeleteTask = async () => {
    if (!deletingTask || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteTask(deletingTask.id);
      showNotification(
        "success",
        `Task "${deletingTask.title}" deleted successfully.`
      );
      setDeletingTask(null);
      await handleTaskMutated();
    } catch (error) {
      showNotification("error", error.message || "Failed to delete task.");
      setDeletingTask(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activeTab={activeTab} onNavigate={setActiveTab} />

      <main className="main-content">
        <Header activeTab={activeTab} />

        <Notification
          notification={notification}
          onClose={() => setNotification(null)}
        />

        {activeTab === "dashboard" && (
          <>
            {dashboardError && (
              <div className="error-banner" role="alert">
                {dashboardError}
              </div>
            )}

            {isLoadingDashboard ? (
              <div className="card loading-state">
                Loading dashboard statistics...
              </div>
            ) : (
              <section className="stats-grid">
                <StatCard
                  title="Total Employees"
                  value={stats.totalEmployees}
                  color="#2563eb"
                />
                <StatCard
                  title="Total Tasks"
                  value={stats.totalTasks}
                  color="#7c3aed"
                />
                <StatCard
                  title="Pending Tasks"
                  value={stats.pendingTasks}
                  color="#f59e0b"
                />
                <StatCard
                  title="In Progress"
                  value={stats.inProgressTasks}
                  color="#0891b2"
                />
                <StatCard
                  title="Completed"
                  value={stats.completedTasks}
                  color="#16a34a"
                />
              </section>
            )}

            <RecentTasks
              tasks={recentTasks}
              isLoading={isLoadingDashboard}
              onViewAll={() => setActiveTab("tasks")}
            />
          </>
        )}

        {activeTab === "employees" && (
          <>
            <EmployeeForm
              onSuccess={handleEmployeeMutated}
              onNotify={showNotification}
            />
            <EmployeeList
              employees={employees}
              isLoading={isLoadingEmployees}
              onEdit={setEditingEmployee}
              onDelete={setDeletingEmployee}
            />
          </>
        )}

        {activeTab === "tasks" && (
          <>
            <TaskForm
              employees={employees}
              onSuccess={handleTaskMutated}
              onNotify={showNotification}
            />
            <TaskList
              tasks={tasks}
              isLoading={isLoadingTasks}
              onEdit={setEditingTask}
              onDelete={setDeletingTask}
            />
          </>
        )}

        <Modal
          isOpen={Boolean(editingEmployee)}
          title="Edit Employee"
          onClose={() => setEditingEmployee(null)}
        >
          <EmployeeForm
            key={editingEmployee?.id || "edit-employee"}
            initialEmployee={editingEmployee}
            inModal
            onCancel={() => setEditingEmployee(null)}
            onNotify={showNotification}
            onSuccess={async () => {
              setEditingEmployee(null);
              await handleEmployeeMutated();
            }}
          />
        </Modal>

        <Modal
          isOpen={Boolean(editingTask)}
          title="Edit Task"
          onClose={() => setEditingTask(null)}
        >
          <TaskForm
            key={editingTask?.id || "edit-task"}
            employees={employees}
            initialTask={editingTask}
            inModal
            onCancel={() => setEditingTask(null)}
            onNotify={showNotification}
            onSuccess={async () => {
              setEditingTask(null);
              await handleTaskMutated();
            }}
          />
        </Modal>

        <ConfirmDialog
          isOpen={Boolean(deletingEmployee)}
          title="Delete Employee"
          message={
            deletingEmployee
              ? `Are you sure you want to delete "${deletingEmployee.name}"? This action cannot be undone.`
              : ""
          }
          isSubmitting={isDeleting}
          onConfirm={handleConfirmDeleteEmployee}
          onCancel={() => setDeletingEmployee(null)}
        />

        <ConfirmDialog
          isOpen={Boolean(deletingTask)}
          title="Delete Task"
          message={
            deletingTask
              ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
              : ""
          }
          isSubmitting={isDeleting}
          onConfirm={handleConfirmDeleteTask}
          onCancel={() => setDeletingTask(null)}
        />
      </main>
    </div>
  );
}

export default App;
