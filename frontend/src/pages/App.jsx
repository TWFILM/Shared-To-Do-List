import { useState, useEffect } from "react";
import TaskCard from "../components/Taskcard";
import Projectcard from "../components/Projectcard";
import "../static/App.css";
import CalendarApp from "../components/CalendarApp";

function App({ isSidebarOpen, username, avatar }) {
  const [currentDate, setCurrentDate] = useState("");
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const now = new Date();
    const options = { weekday: "long", month: "long", day: "numeric" };
    setCurrentDate(now.toLocaleDateString("en-US", options));

    const hours = now.getHours();
    if (hours < 12) {
      setGreeting("Good morning");
    } else if (hours < 18) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, []);

  return (
    <div className="app-container">
      <div
        className={`main-content ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        {/* greeting */}
        <div className="greeting">
          <p>{currentDate}</p>
          <div className="user-info">
            {avatar && (
              <img
                src={avatar}
                alt="User Avatar"
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <h2>
              {greeting}, {username}
            </h2>
          </div>
        </div>

        {/* Buttons */}
        <div className="cards-container">
          <TaskCard />
          <Projectcard />
        </div>
        <div className="cards-container">
          <CalendarApp />
        </div>
      </div>
    </div>
  );
}

export default App;
