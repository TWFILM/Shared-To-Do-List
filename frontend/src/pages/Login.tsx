import React, { SyntheticEvent, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import "../assets/Auth.css";
import googleLogo from "../assets/google-logo.svg";

const Login = (props: { setName: (name: string) => void; fetchUser: () => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirect, setRedirect] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const submit = async (e: SyntheticEvent) => {
    e.preventDefault();

    let valid = true;
    setEmailError("");
    setPasswordError("");

    if (!email) {
      setEmailError("Email is required");
      valid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    }

    if (!valid) return;

    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });


    const result = await response.json();

    if (response.ok) {
        props.fetchUser();
        setRedirect(true);
    } else {
        if (result.error) {
            if (result.error === "User not found") {
                setEmailError("No account found with this email.");
            }
            
            if (result.error === "Incorrect password") {
                setPasswordError("Incorrect password. Please try again.");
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
    return <Navigate to="/" />;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <h2 className="auth-title">Login</h2>
        <h3 className="auth-subtitle">Login and collaborate with your team</h3>
        <form className="auth-form" onSubmit={submit}>
          <label>Email</label>
          <input
            type="email"
            className="auth-input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(""); // ล้าง error เมื่อกรอกข้อมูล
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
              setPasswordError(""); // ล้าง error เมื่อกรอกข้อมูล
            }}
          />
            {passwordError && <p className="auth-error">{passwordError}</p>} {/* แสดง error ถ้ามี */}

          <button type="submit" className="auth-button">Login</button>

        </form>
        <p className="auth-text">
          Don't have an account? <Link to="/register" className="auth-link">Register</Link>
        </p>

        <div className="auth-divider">OR</div>
        <button className="auth-google" onClick={handleLogin}>
          <img src={googleLogo} alt="Google Logo" className="google-logo" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
};

export default Login;
