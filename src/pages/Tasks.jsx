
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

function Tasks({
  tasks = [],
  onTaskCreate,
  onStatusChange,
}) {
  return (
    <main className="main-content">

      <section>
        <h1>My Tasks</h1>
        <p>Manage your daily tasks in one workspace.</p>
      </section>

      <section>
        <h2>Task List</h2>

        <div className="task-list">

          {tasks.length === 0 ? (
            <p>No tasks available. Create your first task.</p>
          ) : (

            tasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                onStatusChange={onStatusChange}
              />
            ))

          )}

        </div>
      </section>

      <section>
        <TaskForm onTaskCreate={onTaskCreate} />
      </section>

    </main>
  );
}

export default Tasks;
