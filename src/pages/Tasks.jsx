
import { useState } from "react";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

function formatSummary(summary) {
  return summary
    .replace(/\\([*_-])/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\s+-\s+(?=[A-Z][^:]{1,35}:)/g, "\n")
    .replace(/^\s*-\s*/gm, "• ")
    .trim();
}

function Tasks({
  tasks = [],
  onTaskCreate,
  onStatusChange,
}) {
  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  const handleSummarize = async (task, taskKey) => {
    setLoading((prev) => ({ ...prev, [taskKey]: true }));
    setErrors((prev) => ({ ...prev, [taskKey]: "" }));

    try {
      const response = await fetch(
        "http://localhost:3000/api/ai/summarize",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: task.title,
            description: task.description,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to generate summary."
        );
      }

      setSummaries((prev) => ({
        ...prev,
        [taskKey]: formatSummary(result.data.summary),
      }));
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        [taskKey]: error.message || "AI summarization failed.",
      }));
    } finally {
      setLoading((prev) => ({
        ...prev,
        [taskKey]: false,
      }));
    }
  };

  return (
    <main className="main-content">
      <section>
        <h1>My Tasks</h1>
        <p>Manage your daily tasks in one workspace.</p>
      </section>

      <section>
        <h2>Task List</h2>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p>No tasks available. Create your first task.</p>
          ) : (
            tasks.map((task, index) => {
              const taskKey = task._id || task.id || index;

              return (
                <div className="task-item" key={taskKey}>
                  <TaskCard
                    {...task}
                    onStatusChange={onStatusChange}
                  />

                  <button
                    type="button"
                    onClick={() => handleSummarize(task, taskKey)}
                    disabled={loading[taskKey]}
                  >
                    {loading[taskKey]
                      ? "Generating..."
                      : "AI Summarize"}
                  </button>

                  {summaries[taskKey] && (
                    <div className="ai-summary">
                      <h3>AI Generated Summary</h3>
                      <p style={{ whiteSpace: "pre-line" }}>
                        {summaries[taskKey]}
                      </p>
                    </div>
                  )}

                  {errors[taskKey] && (
                    <p className="error-message">
                      {errors[taskKey]}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <section>
        <TaskForm onTaskCreate={onTaskCreate} />
      </section>
    </main>
  );
}

export default Tasks;
