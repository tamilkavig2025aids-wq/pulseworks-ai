
function TaskCard({ title, description, priority, status, dueDate }) {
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
    </div>
  );
}

export default TaskCard;
