
import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import "./App.css";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Tasks from "./pages/Tasks";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import ExternalAPI from "./pages/ExternalAPI";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { useAuth } from "./context/AuthContext";
import backendApi from "./services/backendApi";

function WorkspaceLayout() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);
  const [taskError, setTaskError] = useState("");

  async function fetchTasks() {
    try {
      setTaskError("");

      const response = await backendApi.get("/tasks");

      const data = response.data?.data;

      const taskList = Array.isArray(data)
        ? data
        : data?.tasks || response.data?.tasks || [];

      setTasks(taskList);
    } catch (error) {
      setTaskError(
        error.response?.data?.message ||
        "Unable to load tasks."
      );
    } finally {
      setTaskLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleTaskCreate(newTask) {
    const response = await backendApi.post("/tasks", {
      ...newTask,
      status: "Pending",
    });

    const data = response.data?.data;
    const createdTask = data?.task || data;

    if (!createdTask?._id) {
      await fetchTasks();
      return;
    }

    setTasks((previousTasks) => [
      ...previousTasks,
      createdTask,
    ]);

    alert("Task saved successfully!");
  }

  async function handleStatusChange(id, newStatus) {
    try {
      const response = await backendApi.put(`/tasks/${id}`, {
        status: newStatus,
      });

      const data = response.data?.data;
      const updatedTask = data?.task || data;

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === id
            ? { ...task, ...updatedTask }
            : task
        )
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Task status update failed."
      );
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="workspace-area">
        <Navbar />

        <Routes>
          <Route
            path="/tasks"
            element={
              taskLoading ? (
                <main className="main-content">
                  <p>Loading tasks...</p>
                </main>
              ) : taskError ? (
                <main className="main-content">
                  <p>{taskError}</p>
                  <button onClick={fetchTasks}>Retry</button>
                </main>
              ) : (
                <Tasks
                  tasks={tasks}
                  onTaskCreate={handleTaskCreate}
                  onStatusChange={handleStatusChange}
                />
              )
            }
          />

          <Route
            path="/analytics"
            element={<Analytics tasks={tasks} />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />

          <Route
            path="/external-api"
            element={<ExternalAPI />}
          />

          <Route
            path="*"
            element={<Navigate to="/tasks" replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Checking login...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? <Navigate to="/tasks" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user ? <Navigate to="/tasks" replace /> : <Register />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<WorkspaceLayout />} />
      </Route>
    </Routes>
  );
}

export default App;
