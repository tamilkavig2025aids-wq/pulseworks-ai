
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  BarChart3,
  Settings,
  Activity,
  Globe,
  Users
} from "lucide-react";

function Sidebar() {
  const links = [
    {
      name: "Tasks",
      path: "/tasks",
      icon: LayoutDashboard
    },
    {
      name: "Create Task",
      path: "/tasks/create",
      icon: PlusCircle
    },
    {
      name: "Task Collaboration",
      path: "/collaboration",
      icon: Users
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: BarChart3
    },
    {
      name: "Activity Feed",
      path: "/activity",
      icon: Activity
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings
    },
    {
      name: "External API",
      path: "/external-api",
      icon: Globe
    }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>PulseWorks AI</h2>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
              end={link.path === "/tasks"}
            >
              <Icon size={19} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
