
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// Task validation schema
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
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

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

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    setUploadError("");
    setImage(null);
    setPreview("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must not exceed 5 MB");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Submit task
  const onSubmit = async (data) => {
    try {
      setUploading(true);
      setUploadError("");

      let attachment = "";

      // Upload image to Cloudinary
      if (image) {
        const formData = new FormData();

        formData.append("image", image);

        const response = await fetch(
          "http://localhost:3000/api/uploads/image",
          {
            method: "POST",
            body: formData,
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || result.msg || "Image upload failed");
        }

        attachment = result.imageUrl;
      }

      // Create task with Cloudinary URL
      await onTaskCreate({
        ...data,
        attachment,
      });

      reset();
      setImage(null);
      setPreview("");
    } catch (error) {
      setUploadError(error.message || "Something went wrong");
    } finally {
      setUploading(false);
    }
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
        <input type="date" {...register("dueDate")} />
        {errors.dueDate && (
          <small className="error-message">
            {errors.dueDate.message}
          </small>
        )}
      </div>

      {/* Image Attachment */}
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
              alt="Selected attachment"
              style={{
                width: "150px",
                height: "120px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
          </div>
        )}

        {uploadError && (
          <small className="error-message">
            {uploadError}
          </small>
        )}
      </div>

      <button
        type="submit"
        className="submit-button"
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Create Task"}
      </button>
    </form>
  );
}

export default TaskForm;
