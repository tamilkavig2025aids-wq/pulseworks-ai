
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const taskSchema = z.strictObject({
  title: z.string()
    .trim()
    .min(3, "Task title must contain at least 3 characters")
    .max(100, "Task title cannot exceed 100 characters"),

  description: z.string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(500, "Description cannot exceed 500 characters"),

  priority: z.enum(["Low", "Medium", "High"]),

  dueDate: z.string()
    .min(1, "Please select a due date")
    .refine(
      (date) => date >= getToday(),
      "Due date cannot be in the past"
    ),
});

function TaskForm({
  task,
  onTaskCreate,
  onTaskUpdate,
}) {
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(task?.attachment || "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const isEditing = Boolean(task?._id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      priority: task?.priority || "Medium",
      dueDate: task?.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
    },
  });

  useEffect(() => {
    reset({
      title: task?.title || "",
      description: task?.description || "",
      priority: task?.priority || "Medium",
      dueDate: task?.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
    });

    setPreview(task?.attachment || "");
    setImage(null);
  }, [task, reset]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    setUploadError("");
    setImage(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Only JPG, PNG and WEBP images are allowed");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must not exceed 5 MB");
      event.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function onSubmit(data) {
    try {
      setUploading(true);
      setUploadError("");

      let attachment = task?.attachment || "";

      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const response = await fetch(
          "http://localhost:3000/api/uploads/image",
          {
            method: "POST",
            credentials: "include",
            body: formData,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
            result.error ||
            result.msg ||
            "Image upload failed"
          );
        }

        attachment = result.imageUrl || result.data?.imageUrl || "";

        if (!attachment) {
          throw new Error("Image uploaded but image URL was not returned");
        }
      }

      const taskData = {
        ...data,
        attachment,
      };

      if (isEditing) {
        await onTaskUpdate(task._id, taskData);
      } else {
        await onTaskCreate(taskData);
      }

      navigate("/tasks");
    } catch (error) {
      setUploadError(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong"
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="main-content">
      <section>
        <h1>{isEditing ? "Edit Task" : "Create New Task"}</h1>
        <p>
          {isEditing
            ? "Update your task details."
            : "Add a new task to your workspace."}
        </p>
      </section>

      <form
        className="task-form"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="form-group">
          <label>Task Title</label>
          <input
            type="text"
            placeholder="Enter task title"
            {...register("title")}
          />
          {errors.title && (
            <small className="error-message">
              {errors.title.message}
            </small>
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
        </div>

        <div className="form-group">
          <label>Due Date</label>
          <input
            type="date"
            min={getToday()}
            {...register("dueDate")}
          />
          {errors.dueDate && (
            <small className="error-message">
              {errors.dueDate.message}
            </small>
          )}
        </div>

        <div className="form-group">
          <label>Task Attachment</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />

          <small>JPG, PNG, WEBP - Maximum 5 MB</small>

          {preview && (
            <div style={{ marginTop: "10px" }}>
              <img
                src={preview}
                alt="Task attachment preview"
                style={{
                  width: "150px",
                  height: "120px",
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />
            </div>
          )}
        </div>

        {uploadError && (
          <p className="error-message">{uploadError}</p>
        )}

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="submit"
            className="submit-button"
            disabled={uploading}
          >
            {uploading
              ? "Saving..."
              : isEditing
                ? "Update Task"
                : "Create Task"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/tasks")}
            disabled={uploading}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}

export default TaskForm;
