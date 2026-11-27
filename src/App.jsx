
import { useState } from "react";
import "./App.css";

import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";

import Tasks from "./pages/Tasks";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import ExternalAPI from "./pages/ExternalAPI";

function App() {
  const [tasks, setTasks] = useState([]);

  // Create a new task
  function handleTaskCreate(newTask) {
    const task = {
      id: Date.now(),
      ...newTask,
      status: "Pending",
    };

    setTasks((previousTasks) => [
      ...previousTasks,
      task,
    ]);
  }

  // Change task status
  function handleStatusChange(id, newStatus) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, status: newStatus }
          : task
      )
    );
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
