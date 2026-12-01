
function TaskCard({
  id,
  _id,
  title,
  description,
  priority,
  status,
  dueDate,
  attachment,
  onStatusChange,
}) {
  const taskId = _id || id;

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
        <span>
          Due date: {dueDate ? new Date(dueDate).toLocaleDateString() : "Not set"}
        </span>
      </div>

      {/* Task Image and Cloudinary Link */}
      {attachment && (
        <div className="task-attachment">

          <img
            src={attachment}
            alt="Task attachment"
            style={{
              width: "180px",
              height: "120px",
              objectFit: "cover",
              borderRadius: "8px",
            }}
          />

          <p>
            <a
              href={attachment}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Image Link
            </a>
          </p>

        </div>
      )}

      <button
        onClick={() =>
          onStatusChange(
            taskId,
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
