import "../static/Sidebar.css";
import { Link } from "react-router-dom";
import { useState } from "react";
import menuicon from "../assets/menu.svg";
import homeicon from "../assets/home.svg";
import taskicon from "../assets/check.svg";
import projicon from "../assets/book.svg";
import calenicon from "../assets/calendar.svg";

const Sidebar = ({ toggleSidebar, isSidebarOpen }) => {
  const [activeLink, setActiveLink] = useState("");

  const handleClick = (link) => {
    setActiveLink(link);
  };

  return (
    <div className={`sidebar ${isSidebarOpen ? "visible" : "hidden"}`}>
      <div className="menu-header">
        <h3>Menu</h3>
        <img
          src={menuicon}
          alt="Menu Icon"
          className="menu-icon"
          onClick={toggleSidebar}
        />
      </div>
      <div className="options">
        <ul>
          <li>
            <Link
              to="/home"
              className={activeLink === "home" ? "active" : ""}
              onClick={() => handleClick("home")}
            >
              <img src={homeicon} alt="Home Icon" className="home-icon" />
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/tasks"
              className={activeLink === "tasks" ? "active" : ""}
              onClick={() => handleClick("tasks")}
            >
              <img src={taskicon} alt="Task Icon" className="task-icon" />
              Tasks
            </Link>
          </li>
          <li>
            <Link
              to="/projects"
              className={activeLink === "projects" ? "active" : ""}
              onClick={() => handleClick("projects")}
            >
              <img src={projicon} alt="Project Icon" className="proj-icon" />
              Projects
            </Link>
          </li>
          <li>
            <Link
              to="/calendar"
              className={activeLink === "calendar" ? "active" : ""}
              onClick={() => handleClick("calendar")}
            >
              <img src={calenicon} alt="Calendar Icon" className="calen-icon" />
              Calendar
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
