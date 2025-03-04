import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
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
import CalendarApp from "./pages/CalendarApp";
import ProjectDetails from "./pages/ProjectDetails";
import UserProfileModal from "./components/UserProfileModal";


function Test() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [login_method, setLoginMethod] = useState(""); // ✅ เพิ่ม state สำหรับ login_method
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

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
      if (content) {
        setUsername(content.username);
        setEmail(content.email);
        setAvatar(content.avatar); // ✅ ดึง avatar ที่อัปเดตแล้ว
        setLoginMethod(content.login_method);
      }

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
      
      <Nav 
        email={email} 
        avatar={avatar} 
        setName={setEmail} 
        setShowProfileModal={setShowProfileModal} // ✅ ส่งฟังก์ชันเปิด Modal ไปที่ Nav
      />

      <UserProfileModal
        show={showProfileModal}
        onHide={() => setShowProfileModal(false)}
        user={{ username, email, avatar, login_method }}
        onSave={async () => {
          await fetchUser(); // ✅ รอให้ fetchUser ทำงานเสร็จก่อน
          setShowProfileModal(false);
        }}
      />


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
          <Route path="/calendar" element={<CalendarApp isSidebarOpen={isSidebarOpen} />} />
          <Route path="/project/:id" element={<ProjectDetails isSidebarOpen={isSidebarOpen} />} />
          <Route path="/" element={<Blank email={email}/>}/>
        </Routes>
      </main>
    </Router>
  );
}

function Blank({email}) {
  const navigate = useNavigate();
  
  if (email && email.length > 0) {
     navigate("/home", {replace: true})
  } else {
    navigate("/login")
  }
  
  
  return null
}

export default Test;
