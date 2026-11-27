
import {
  CheckSquare,
  ChartNoAxesCombined,
  Settings,
  Globe,
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <h3>WORKSPACE</h3>

      <nav className="sidebar-menu">
        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <CheckSquare size={19} />
          <span>Tasks</span>
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <ChartNoAxesCombined size={19} />
          <span>Analytics</span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <NavLink
          to="/external-api"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <Globe size={19} />
          <span>External API</span>
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;
