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
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [loginMethod, setLoginMethod] = useState(""); // ✅ เพิ่ม state สำหรับ login_method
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
      setUsername(content.username);
      setEmail(content.email);
      setAvatar(content.avatar);
      setLoginMethod(content.login_method); // ✅ ดึง login_method จาก API

      console.log("User Data:", content);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <Router>
      <Nav email={email} setName={setEmail} />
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
          <Route
            path="/login"
            element={<Login setName={setEmail} fetchUser={fetchUser} />}
          />
          <Route path="/register" element={<Register />} />
          <Route
            path="/home"
            element={
              <App
                isSidebarOpen={isSidebarOpen}
                username={username}
                avatar={avatar}
                email={email}
                login_method={loginMethod} // ✅ ส่งค่า login_method ไปที่ App.jsx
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
          <Route path="/project/:id" element={<ProjectDetails isSidebarOpen={isSidebarOpen} />} />
        </Routes>
      </main>
    </Router>
  );
}

export default Test;
