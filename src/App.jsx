
import { useState, useEffect } from "react";
import "./App.css";

import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Tasks from "./pages/Tasks";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import ExternalAPI from "./pages/ExternalAPI";

const API_URL = "http://localhost:3000/api/tasks";

// Existing MongoDB User ID
const USER_ID = "6b0d6287e472531db42ac5dc";

function App() {
  const [tasks, setTasks] = useState([]);

  // Load tasks from MongoDB
  useEffect(() => {
    async function fetchTasks() {
      try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load tasks"
          );
        }

        setTasks(result.data || []);
      } catch (error) {
        console.error("Loading tasks failed:", error.message);
      }
    }

    fetchTasks();
  }, []);

  // Create and save task in MongoDB
  async function handleTaskCreate(newTask) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...newTask,
        user: USER_ID,
        status: "Pending",
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Task creation failed"
      );
    }

    setTasks((previousTasks) => [
      ...previousTasks,
      result.data,
    ]);

    alert("Task saved successfully!");
  }

  // Update task status in MongoDB
  async function handleStatusChange(id, newStatus) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Status update failed"
        );
      }

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === id
            ? { ...task, ...result.data }
            : task
        )
      );
    } catch (error) {
      console.error("Status update failed:", error.message);
      alert(error.message);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/tasks" replace />}
        />

        <Route
          path="/tasks"
          element={
            <Tasks
              tasks={tasks}
              onTaskCreate={handleTaskCreate}
              onStatusChange={handleStatusChange}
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
          path="*"
          element={<Navigate to="/tasks" replace />}
        />
      </Routes>
    </div>
  );
}

export default App;
