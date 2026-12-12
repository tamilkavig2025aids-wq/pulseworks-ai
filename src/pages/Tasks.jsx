import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TaskCard from "../components/TaskCard";
import PdfAssistant from "../components/PdfAssistant";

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
  onStatusChange,
  onTaskDelete,
  onEditTask,
}) {
  const navigate = useNavigate();

  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  async function handleSummarize(task, taskKey) {
    setLoading((prev) => ({ ...prev, [taskKey]: true }));
    setErrors((prev) => ({ ...prev, [taskKey]: "" }));

    try {
      const response = await fetch("/api/ai/summarize", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
        }),
      });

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
  }

  return (
    <main className="main-content">
      <section className="tasks-heading">
        <div>
          <h1>My Tasks</h1>
          <p>Manage and track your daily tasks.</p>
        </div>

        <button
          type="button"
          className="submit-button"
          onClick={() => navigate("/tasks/create")}
        >
          + Create New Task
        </button>
      </section>

      <section>
        <h2>Task List ({tasks.length})</h2>

        <div className="task-list">
          {tasks.length === 0 ? (
            <div className="empty-tasks">
              <h3>No tasks yet</h3>
              <p>Create your first task to get started.</p>

              <button
                type="button"
                onClick={() => navigate("/tasks/create")}
              >
                Create Task
              </button>
            </div>
          ) : (
            tasks.map((task, index) => {
              const taskKey = task._id || task.id || index;

              return (
                <div className="task-item" key={taskKey}>
                  <TaskCard
                    {...task}
                    onStatusChange={onStatusChange}
                    onEdit={() => onEditTask(taskKey)}
                    onDelete={() => onTaskDelete(taskKey)}
                  />

                  <div className="task-ai-section">
                    <button
                      type="button"
                      onClick={() =>
                        handleSummarize(task, taskKey)
                      }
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

                  <PdfAssistant taskId={taskKey} />
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

export default Tasks;
