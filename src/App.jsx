
import { useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import TaskCard from "./components/TaskCard";
import TaskForm from "./components/TaskForm";

function App() {
  const [tasks, setTasks] = useState([]);

  function handleTaskCreate(newTask) {
    const task = {
      id: Date.now(),
      ...newTask,
      status: "Pending",
    };

    setTasks([...tasks, task]);
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="main-content">

        <section id="dashboard">
          <h1>PulseWorks AI Dashboard</h1>
          <p>Welcome to your workspace.</p>
        </section>

        <section id="tasks">
          <h2>My Tasks</h2>

          <div className="task-list">
            {tasks.length === 0 ? (
              <p>No tasks available. Create your first task.</p>
            ) : (
              tasks.map((task) => (
                <TaskCard key={task.id} {...task} />
              ))
            )}
          </div>
        </section>

        <section id="create-task">
          <TaskForm onTaskCreate={handleTaskCreate} />
        </section>

      </main>
    </div>
  );
}

export default App;
