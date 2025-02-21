import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./Test.css";
import Nav from "./components/Nav";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";

function Test() {
  const [email, setName] = useState("");
  const [username, setUser] = useState("");


  const fetchUser = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/user", {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const content = await response.json();
      setUser(content.username);
      setName(content.email);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  },[]);


  return (
    <Router>
      <Nav email={email} setName={setName}/>
      <main className="form-signin">
        <Routes>
          <Route path="/" element={<Home username={username} />} />
          <Route path="/login" element={<Login setName={setName} fetchUser={fetchUser}/>} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </Router>
  );
}

export default Test;
