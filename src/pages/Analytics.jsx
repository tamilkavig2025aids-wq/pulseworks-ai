
function Analytics({ tasks }) {

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  return (
    <main className="main-content">

      <h1>Analytics</h1>
      <p>Track your workspace performance.</p>

      <div className="task-list">

        <div className="task-card">
          <h3>Total Tasks</h3>
          <h2>{totalTasks}</h2>
        </div>

        <div className="task-card">
          <h3>Completed Tasks</h3>
          <h2>{completedTasks}</h2>
        </div>

        <div className="task-card">
          <h3>Pending Tasks</h3>
          <h2>{pendingTasks}</h2>
        </div>

      </div>

    </main>
  );
}

export default Analytics;
