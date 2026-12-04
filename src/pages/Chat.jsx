
import { useEffect, useMemo, useState } from "react";
import {
  Send,
  PlusCircle,
  MessageCircle,
  RefreshCw
} from "lucide-react";

import backendApi from "../services/backendApi";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";
import "./Chat.css";
function Chat() {
  const { user } = useAuth();

  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = String(user?._id || "");
  const isAdmin = user?.role === "admin";

  function idOf(value) {
    return String(value?._id || value || "");
  }

  function taskBelongsToContact(task, contact) {
    const contactId = idOf(contact);
    const senderId = idOf(task.createdBy);
    const receiverId = idOf(task.assignedTo);

    // Support tasks created before collaboration was introduced
    if (!senderId && !receiverId) {
      return idOf(task.user) === contactId;
    }

    return (
      (senderId === currentUserId && receiverId === contactId) ||
      (senderId === contactId && receiverId === currentUserId)
    );
  }

  const visibleTasks = useMemo(() => {
    if (!selectedContact) return [];

    return tasks.filter((task) =>
      taskBelongsToContact(task, selectedContact)
    );
  }, [tasks, selectedContact, currentUserId]);

  async function loadData() {
    try {
      setError("");

      const [contactResponse, taskResponse] = await Promise.all([
        backendApi.get("/users/chat-contacts"),
        backendApi.get("/tasks")
      ]);

      const allContacts =
        contactResponse.data?.users ||
        contactResponse.data?.data?.users ||
        [];

      const allowedContacts = allContacts.filter((contact) => {
        if (isAdmin) return contact.role === "member";
        return contact.role === "admin";
      });

      const taskList =
        taskResponse.data?.tasks ||
        taskResponse.data?.data?.tasks ||
        [];

      setContacts(allowedContacts);
      setTasks(Array.isArray(taskList) ? taskList : []);

      if (allowedContacts.length > 0) {
        setSelectedContact((previous) => {
          if (!previous) return allowedContacts[0];

          return (
            allowedContacts.find(
              (contact) => idOf(contact) === idOf(previous)
            ) || allowedContacts[0]
          );
        });
      } else {
        setSelectedContact(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load collaboration data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Listen for live task events
  useEffect(() => {
    function updateTask(task) {
      if (!task?._id) return;

      setTasks((previous) => {
        const exists = previous.some(
          (item) => idOf(item._id) === idOf(task._id)
        );

        if (exists) {
          return previous.map((item) =>
            idOf(item._id) === idOf(task._id) ? task : item
          );
        }

        return [task, ...previous];
      });

      setSelectedTask((previous) =>
        previous && idOf(previous._id) === idOf(task._id)
          ? task
          : previous
      );
    }

    function receiveComment(data) {
      if (!data?.taskId || !data?.comment) return;

      setTasks((previous) =>
        previous.map((task) =>
          idOf(task._id) === idOf(data.taskId)
            ? {
                ...task,
                comments: [
                  ...(task.comments || []).filter(
                    (item) => idOf(item._id) !== idOf(data.comment._id)
                  ),
                  data.comment
                ]
              }
            : task
        )
      );

      setSelectedTask((previous) => {
        if (!previous || idOf(previous._id) !== idOf(data.taskId)) {
          return previous;
        }

        const oldComments = previous.comments || [];
        const exists = oldComments.some(
          (item) => idOf(item._id) === idOf(data.comment._id)
        );

        return {
          ...previous,
          comments: exists
            ? oldComments
            : [...oldComments, data.comment]
        };
      });
    }

    socket.on("task_received", updateTask);
    socket.on("task_updated", updateTask);
    socket.on("task_comment", receiveComment);

    return () => {
      socket.off("task_received", updateTask);
      socket.off("task_updated", updateTask);
      socket.off("task_comment", receiveComment);
    };
  }, []);

  async function sendTask(event) {
    event.preventDefault();

    if (!selectedContact) {
      setError("Please select a recipient.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError("Enter task title and description.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await backendApi.post("/tasks", {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate || undefined,
        assignedTo: selectedContact._id
      });

      const newTask = response.data.task;

      setTasks((previous) => [newTask, ...previous]);
      setSelectedTask(newTask);

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send task."
      );
    } finally {
      setSending(false);
    }
  }

  async function changeStatus(task, status) {
    try {
      setError("");

      const response = await backendApi.put(
        `/tasks/${task._id}`,
        { status }
      );

      const updatedTask = response.data.task;

      setTasks((previous) =>
        previous.map((item) =>
          idOf(item._id) === idOf(updatedTask._id)
            ? updatedTask
            : item
        )
      );

      setSelectedTask(updatedTask);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update task status."
      );
    }
  }

  async function sendComment(event) {
    event.preventDefault();

    if (!comment.trim() || !selectedTask) return;

    try {
      setError("");

      const response = await backendApi.post(
        `/tasks/${selectedTask._id}/comments`,
        { message: comment.trim() }
      );

      const updatedTask = response.data.task;

      setTasks((previous) =>
        previous.map((task) =>
          idOf(task._id) === idOf(updatedTask._id)
            ? updatedTask
            : task
        )
      );

      setSelectedTask(updatedTask);
      setComment("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send reply."
      );
    }
  }

  if (loading) {
    return (
      <main className="main-content">
        <p>Loading collaboration workspace...</p>
      </main>
    );
  }

  return (
    <main className="main-content">
      <div className="chat-heading">
        <div>
          <h2>Task Collaboration</h2>
          <p>Send tasks and communicate directly with your workspace partner.</p>
        </div>

        <button type="button" onClick={loadData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="collaboration-layout">
        <aside className="collaboration-contacts">
          <h3>{isAdmin ? "Workspace Members" : "Administrators"}</h3>

          {contacts.length === 0 ? (
            <p>No available contacts found.</p>
          ) : (
            contacts.map((contact) => (
              <button
                type="button"
                key={contact._id}
                className={
                  idOf(selectedContact) === idOf(contact)
                    ? "collaboration-contact active"
                    : "collaboration-contact"
                }
                onClick={() => {
                  setSelectedContact(contact);
                  setSelectedTask(null);
                }}
              >
                <span className="chat-avatar">
                  {contact.name?.charAt(0).toUpperCase()}
                </span>

                <span>
                  <strong>{contact.name}</strong>
                  <small>{contact.email}</small>
                </span>
              </button>
            ))
          )}
        </aside>

        <section className="collaboration-main">
          {!selectedContact ? (
            <div className="chat-empty">
              <MessageCircle size={45} />
              <h3>No contact selected</h3>
            </div>
          ) : (
            <>
              <div className="collaboration-header">
                <div>
                  <h3>{selectedContact.name}</h3>
                  <small>
                    {isAdmin ? "Member" : "Administrator"}
                  </small>
                </div>
              </div>

              <div className="collaboration-content">
                <section className="task-send-panel">
                  <h3>
                    <PlusCircle size={18} /> Send a Task
                  </h3>

                  <form onSubmit={sendTask}>
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Task title"
                      minLength={3}
                      maxLength={100}
                      required
                    />

                    <textarea
                      value={description}
                      onChange={(event) =>
                        setDescription(event.target.value)
                      }
                      placeholder="Describe the task or request..."
                      minLength={1}
                      maxLength={500}
                      rows={3}
                      required
                    />

                    <div className="task-form-row">
                      <select
                        value={priority}
                        onChange={(event) =>
                          setPriority(event.target.value)
                        }
                      >
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                      </select>

                      <input
                        type="date"
                        value={dueDate}
                        onChange={(event) =>
                          setDueDate(event.target.value)
                        }
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>

                    <button type="submit" disabled={sending}>
                      <Send size={16} />
                      {sending ? "Sending..." : `Send to ${selectedContact.name}`}
                    </button>
                  </form>
                </section>

                <section className="shared-tasks-panel">
                  <h3>Shared Tasks ({visibleTasks.length})</h3>

                  {visibleTasks.length === 0 ? (
                    <p>No shared tasks yet. Send the first task!</p>
                  ) : (
                    visibleTasks.map((task) => (
                      <button
                        type="button"
                        key={task._id}
                        className={
                          idOf(selectedTask?._id) === idOf(task._id)
                            ? "shared-task active"
                            : "shared-task"
                        }
                        onClick={() => setSelectedTask(task)}
                      >
                        <strong>{task.title}</strong>
                        <small>
                          {task.priority} · {task.status}
                        </small>
                        <small>
                          From: {task.createdBy?.name || "Previous task"}
                          {" → "}
                          To: {task.assignedTo?.name || task.user?.name || "User"}
                        </small>
                      </button>
                    ))
                  )}
                </section>

                <section className="task-details-panel">
                  {!selectedTask ? (
                    <div className="chat-empty">
                      <MessageCircle size={35} />
                      <p>Select a shared task to view its discussion.</p>
                    </div>
                  ) : (
                    <>
                      <h3>{selectedTask.title}</h3>
                      <p>{selectedTask.description}</p>

                      <div className="task-meta">
                        <span>Priority: {selectedTask.priority}</span>
                        <span>Status: {selectedTask.status}</span>
                      </div>

                      <label htmlFor="task-status">
                        Update task status
                      </label>

                      <select
                        id="task-status"
                        value={selectedTask.status}
                        onChange={(event) =>
                          changeStatus(selectedTask, event.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <h4>Discussion and Replies</h4>

                      <div className="task-comments">
                        {(selectedTask.comments || []).map((item, index) => (
                          <div
                            className={
                              idOf(item.sender) === currentUserId
                                ? "task-comment own"
                                : "task-comment"
                            }
                            key={item._id || index}
                          >
                            <strong>
                              {item.sender?.name || "Workspace member"}
                            </strong>
                            <p>{item.message}</p>
                            <small>
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString()
                                : ""}
                            </small>
                          </div>
                        ))}

                        {(selectedTask.comments || []).length === 0 && (
                          <p>No replies yet.</p>
                        )}
                      </div>

                      <form
                        className="task-comment-form"
                        onSubmit={sendComment}
                      >
                        <input
                          value={comment}
                          onChange={(event) => setComment(event.target.value)}
                          placeholder="Write a reply..."
                          maxLength={2000}
                          required
                        />

                        <button type="submit" disabled={!comment.trim()}>
                          <Send size={17} />
                        </button>
                      </form>
                    </>
                  )}
                </section>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Chat;
