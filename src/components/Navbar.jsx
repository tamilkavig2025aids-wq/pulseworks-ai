
import { Search, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to logout. Please try again.");
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="brand-logo">P</div>
        <h2>PulseWorks AI</h2>
      </div>

      <div className="navbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search tasks, projects..."
        />
      </div>

      <div className="navbar-actions">
        <button
          className="icon-button"
          aria-label="Notifications"
          type="button"
        >
          <Bell size={20} />
        </button>

        <div className="user-profile">
          <div className="user-avatar">
            {initials}
          </div>

          <div>
            <strong>{user?.name || "User"}</strong>
            <small>
              {user?.role === "admin" ? "Administrator" : "Member"}
            </small>
          </div>
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
