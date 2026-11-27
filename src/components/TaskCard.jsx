
function TaskCard({
  id,
  title,
  description,
  priority,
  status,
  dueDate,
  onStatusChange,
}) {
  return (
    <div className="task-card">

      <div className="task-card-header">

        <span className={`priority-badge ${priority.toLowerCase()}`}>
          {priority}
        </span>

        <span className={`task-status ${status.toLowerCase().replace(" ", "-")}`}>
          {status}
        </span>

      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <div className="task-card-footer">
        <span>Due date: {dueDate}</span>
      </div>

      <button
        onClick={() =>
          onStatusChange(
            id,
            status === "Pending" ? "Completed" : "Pending"
          )
        }
      >
        {status === "Pending"
          ? "Mark as Completed"
          : "Mark as Pending"}
      </button>

    </div>
  );
}

export default TaskCard;
