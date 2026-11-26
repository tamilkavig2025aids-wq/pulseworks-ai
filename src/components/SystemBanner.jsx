
import { useEffect, useState } from "react";

function SystemBanner() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="system-banner">
      <div className="system-status">
        <span className="status-dot"></span>
        <span>All Systems Operational</span>
      </div>

      <div className="system-time">
        {currentTime.toLocaleDateString()} |{" "}
        {currentTime.toLocaleTimeString()}
      </div>
    </div>
  );
}

export default SystemBanner;
