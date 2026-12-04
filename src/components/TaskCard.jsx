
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
  onEdit,
  onDelete,
}) {
  const taskId = _id || id;

  return (
    <div className="task-card">
      <div className="task-card-header">
        <span
          className={`priority-badge ${(priority || "Medium").toLowerCase()}`}
        >
          {priority || "Medium"} Priority
        </span>

        <span
          className={`task-status ${(status || "Pending")
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          {status || "Pending"}
        </span>
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <div className="task-card-footer">
        <span>
          Due date:{" "}
          {dueDate
            ? new Date(dueDate).toLocaleDateString()
            : "Not set"}
        </span>
      </div>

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
              View Attachment
            </a>
          </p>
        </div>
      )}

      <div className="task-card-actions">
        <div className="form-group">
          <label>Update Status</label>

          <select
            value={status || "Pending"}
            onChange={(event) =>
              onStatusChange(taskId, event.target.value)
            }
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onEdit}
        >
          Edit
        </button>

        <button
          type="button"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
