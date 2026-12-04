import { useEffect, useState } from "react";
import backendApi from "../services/backendApi";
import socket from "../services/socket";

function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchActivities() {
      try {
        const response = await backendApi.get("/activities");
        setActivities(response.data.activities || []);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load activities"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchActivities();

    function handleNewActivity(activity) {
      setActivities((previous) => {
        const exists = previous.some(
          (item) => item._id === activity._id
        );

        if (exists) return previous;

        return [activity, ...previous].slice(0, 50);
      });
    }

    socket.on("new_activity", handleNewActivity);

    return () => {
      socket.off("new_activity", handleNewActivity);
    };
  }, []);

  const getActionLabel = (action) => {
    const labels = {
      task_created: "Created a task",
      task_updated: "Updated a task",
      task_completed: "Completed a task",
      task_deleted: "Deleted a task",
      message_sent: "Sent a message",
    };

    return labels[action] || action;
  };

  return (
    <main style={{ padding: "24px" }}>
      <h2>Activity Feed</h2>
      <p>Recent workspace activities</p>

      {loading && <p>Loading activities...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && activities.length === 0 && (
        <p>No activities found.</p>
      )}

      <div>
        {activities.map((activity) => (
          <div
            key={activity._id}
            style={{
              padding: "16px",
              marginBottom: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <strong>
              {activity.user?.name || "Unknown user"}
            </strong>

            <p>{getActionLabel(activity.action)}</p>

            <p>{activity.description}</p>

            {activity.relatedTask?.title && (
              <small>
                Task: {activity.relatedTask.title}
              </small>
            )}

            <p style={{ color: "#777", fontSize: "12px" }}>
              {activity.createdAt
                ? new Date(activity.createdAt).toLocaleString()
                : ""}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}

export default ActivityFeed;
