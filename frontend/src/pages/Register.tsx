import React, { SyntheticEvent, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import "../assets/Auth.css";
import googleLogo from "../assets/google-logo.svg";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirect, setRedirect] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const submit = async (e: SyntheticEvent) => {
    e.preventDefault();

    let valid = true;

    if (!username) {
      setUsernameError("Username is required");
      valid = false;
    }

    if (!email) {
      setEmailError("Email is required");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    }

    if (!valid) return;

    const response = await fetch("http://localhost:3000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    const result = await response.json();
    
    if (response.ok) {
        // props.fetchUser();
        setRedirect(true);
    } else {
        if (result.error) {
            if (result.error === "Email is already registered. Please log in instead.") {
                setEmailError("Email is already registered. Please log in instead.");
            }            
            console.error("Login failed:", result.error);
            return;
        }
    }
  };

  const handleLogin = () => {
    window.location.href = "http://localhost:3000/api/auth/google";
  };

  if (redirect) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <h2 className="auth-title">Register</h2>
        <h3 className="auth-subtitle">Create an account and collaborate with your team</h3>
        <form className="auth-form" onSubmit={submit}>

          <label>Username</label>
          <input
            type="text"
            className="auth-input"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setUsernameError(""); // ล้าง error เมื่อแก้ไข
            }}
          />
          {usernameError && <p className="auth-error">{usernameError}</p>}

          <label>Email</label>
          <input
            type="email"
            className="auth-input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(""); // ล้าง error เมื่อแก้ไข
            }}
            onInvalid={(e) => {
              e.preventDefault(); // ปิดข้อความแจ้งเตือนของเบราว์เซอร์
              setEmailError("Invalid email format");
            }}
            onInput={(e) => setEmailError("")} // ล้าง error เมื่อผู้ใช้พิมพ์ใหม่
          />
          {emailError && <p className="auth-error">{emailError}</p>} {/* แสดง error ถ้ามี */}

          <label>Password</label>
          <input
            type="password"
            className="auth-input"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError(""); // ล้าง error เมื่อแก้ไข
            }}
          />
          {passwordError && <p className="auth-error">{passwordError}</p>} {/* แสดง error ถ้ามี */}

          <button type="submit" className="auth-button">Register</button>

        </form>
        <p className="auth-text">
          Already have an account? <Link to="/login" className="auth-link">Login</Link>
        </p>

        <div></div>
        <button className="auth-google" onClick={handleLogin}>
          <img src={googleLogo} alt="Google Logo" className="google-logo" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
};

export default Register;
