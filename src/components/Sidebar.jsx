
import {
  LayoutDashboard,
  CheckSquare,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <h3>WORKSPACE</h3>

      <nav className="sidebar-menu">
        <a href="#dashboard" className="sidebar-link active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </a>

        <a href="#tasks" className="sidebar-link">
          <CheckSquare size={19} />
          <span>My Tasks</span>
        </a>
      </nav>
    </aside>
  );
}

export default Sidebar;
