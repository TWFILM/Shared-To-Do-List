import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./Test.css";
import Nav from "./components/Nav";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Sidebar from "./components/Sidebar";
import Task from "./pages/Task";
import App from "./pages/App";
import Project from "./pages/Project";
import menuicon from "./assets/menu.svg";
import CalendarApp from "./components/CalendarApp";
import ProjectDetails from "./pages/ProjectDetails";

function Test() {
  const [email, setName] = useState("");
  const [username, setUser] = useState("");
  const [avatar, setAvatar] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const fetchUser = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/user", {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const content = await response.json();
      setUser(content.username);
      setName(content.email);
      setAvatar(content.avatar);
      console.log("Avatar URL:", content.avatar);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <Router>
      <Nav email={email} setName={setName} />

      <Sidebar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

      {!isSidebarOpen && (
        <img
          src={menuicon}
          alt="Menu Icon"
          className="menu-icon toggle-icon"
          onClick={toggleSidebar}
          style={{ position: "absolute", top: "17px", left: "20px" }}
        />
      )}

      <main className="form-signin">
        <Routes>
          {/* <Route path="/" element={<Home username={username} />} /> */}
          <Route
            path="/login"
            element={<Login setName={setName} fetchUser={fetchUser} />}
          />
          <Route path="/register" element={<Register />} />
          <Route
            path="/home"
            element={
              <App
                isSidebarOpen={isSidebarOpen}
                username={username}
                avatar={avatar}
              />
            }
          />
          <Route
            path="/tasks"
            element={<Task isSidebarOpen={isSidebarOpen} />}
          />
          <Route
            path="/projects"
            element={<Project isSidebarOpen={isSidebarOpen} />}
          />
          <Route path="/calendar" element={<CalendarApp />} />
          <Route path="/project/:id" element={<ProjectDetails isSidebarOpen={isSidebarOpen} />}/>
        </Routes>
      </main>
    </Router>
  );
}

export default Test;
