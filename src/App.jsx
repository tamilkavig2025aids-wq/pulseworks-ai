
import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import "./App.css";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Tasks from "./pages/Tasks";
import TaskForm from "./components/TaskForm";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import ExternalAPI from "./pages/ExternalAPI";
import ActivityFeed from "./pages/ActivityFeed";
import Chat from "./pages/Chat";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { useAuth } from "./context/AuthContext";
import backendApi from "./services/backendApi";

function CreateTaskPage({ onTaskCreate }) {
  return <TaskForm onTaskCreate={onTaskCreate} />;
}

function EditTaskPage({ tasks, onTaskUpdate }) {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTask() {
      try {
        const response = await backendApi.get(`/tasks/${id}`);

        const data =
          response.data?.task ||
          response.data?.data?.task ||
          response.data?.data;

        if (!data?._id) {
          throw new Error("Task not found.");
        }

        setTask(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load task."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [id, tasks]);

  if (loading) {
    return (
      <main className="main-content">
        <p>Loading task...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="main-content">
        <p className="error-message">{error}</p>
      </main>
    );
  }

  return (
    <TaskForm
      task={task}
      onTaskUpdate={onTaskUpdate}
    />
  );
}

function WorkspaceLayout() {
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);
  const [taskError, setTaskError] = useState("");

  const navigate = useNavigate();

  async function fetchTasks() {
    try {
      setTaskError("");

      const response = await backendApi.get("/tasks");

      const taskList =
        response.data?.tasks ||
        response.data?.data?.tasks ||
        response.data?.data ||
        [];

      setTasks(Array.isArray(taskList) ? taskList : []);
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

    const createdTask = response.data?.task;

    if (createdTask?._id) {
      setTasks((previous) => [createdTask, ...previous]);
    } else {
      await fetchTasks();
    }

    alert("Task created successfully!");
  }

  async function handleTaskUpdate(id, updates) {
    const response = await backendApi.put(
      `/tasks/${id}`,
      updates
    );

    const updatedTask = response.data?.task;

    if (updatedTask?._id) {
      setTasks((previous) =>
        previous.map((task) =>
          task._id === id ? updatedTask : task
        )
      );
    } else {
      await fetchTasks();
    }

    alert("Task updated successfully!");
  }

  async function handleStatusChange(id, newStatus) {
    try {
      await handleTaskUpdate(id, {
        status: newStatus,
      });
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Task status update failed."
      );
    }
  }

  async function handleTaskDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await backendApi.delete(`/tasks/${id}`);

      setTasks((previous) =>
        previous.filter((task) => task._id !== id)
      );

      alert("Task deleted successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete task."
      );
    }
  }

  function handleEditTask(id) {
    navigate(`/tasks/edit/${id}`);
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
                  <button onClick={fetchTasks}>
                    Retry
                  </button>
                </main>
              ) : (
                <Tasks
                  tasks={tasks}
                  onStatusChange={handleStatusChange}
                  onTaskDelete={handleTaskDelete}
                  onEditTask={handleEditTask}
                />
              )
            }
          />

          <Route
            path="/tasks/create"
            element={
              <CreateTaskPage
                onTaskCreate={handleTaskCreate}
              />
            }
          />

          <Route
            path="/tasks/edit/:id"
            element={
              <EditTaskPage
                tasks={tasks}
                onTaskUpdate={handleTaskUpdate}
              />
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
            path="/activity"
            element={<ActivityFeed />}
          />

          <Route
            path="/collaboration"
            element={<Chat />}
          />

          <Route
            path="*"
            element={
              <Navigate to="/tasks" replace />
            }
          />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Checking login...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/tasks" replace />
          ) : (
            <Login />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/tasks" replace />
          ) : (
            <Register />
          )
        }
      />

      <Route
        element={<ProtectedRoute />}
      >
        <Route
          path="/*"
          element={<WorkspaceLayout />}
        />
      </Route>
    </Routes>
  );
}

export default App;
