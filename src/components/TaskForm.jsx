
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// Strict task validation schema
const taskSchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters")
    .max(100, "Task title cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(500, "Description cannot exceed 500 characters"),

  priority: z.enum(["Low", "Medium", "High"]),

  dueDate: z
    .string()
    .min(1, "Please select a due date")
    .refine(
      (date) => date >= new Date().toLocaleDateString("en-CA"),
      "Due date cannot be in the past"
    ),
});

function TaskForm({ onTaskCreate }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "Medium",
      dueDate: "",
    },
  });

  const onSubmit = (data) => {
    onTaskCreate(data);
    reset();
  };

  return (
    <form className="task-form" onSubmit={handleSubmit(onSubmit)}>
      <h2>Create New Task</h2>

      <div className="form-group">
        <label>Task Title</label>
        <input
          type="text"
          placeholder="Enter task title"
          {...register("title")}
        />
        {errors.title && (
          <small className="error-message">{errors.title.message}</small>
        )}
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          placeholder="Describe your task"
          rows="4"
          {...register("description")}
        />
        {errors.description && (
          <small className="error-message">
            {errors.description.message}
          </small>
        )}
      </div>

      <div className="form-group">
        <label>Priority</label>
        <select {...register("priority")}>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        {errors.priority && (
          <small className="error-message">{errors.priority.message}</small>
        )}
      </div>

      <div className="form-group">
        <label>Due Date</label>
        <input type="date" {...register("dueDate")} />
        {errors.dueDate && (
          <small className="error-message">{errors.dueDate.message}</small>
        )}
      </div>

      <button type="submit" className="submit-button">
        Create Task
      </button>
    </form>
  );
}

export default TaskForm;
