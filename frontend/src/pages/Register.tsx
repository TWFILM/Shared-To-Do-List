import React, { SyntheticEvent, useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import Particles from '../react-bits/Backgrounds/Particles/Particles';
import "../static/Auth.css";
import googleLogo from "../assets/google-logo.svg";
import githubLogo from "../assets/github-logo.svg";

const Register = () => {
  useEffect(() => {
    document.title = "Todo-List - Sign Up";
  }, []);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirect, setRedirect] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: SyntheticEvent) => {
    e.preventDefault();

    let valid = true;
    const trimmedUsername = username.trim(); // ✅ ตัดช่องว่างหน้า-หลัง

    if (!trimmedUsername) {
      setUsernameError(" * Username cannot be empty or spaces only");
      valid = false;
    }

    if (!email) {
      setEmailError(" *");
      valid = false;
    }

    if (!password) {
      setPasswordError(" *");
      valid = false;
    }

    if (!valid) return;

    setIsLoading(true);

    const response = await fetch("http://localhost:3000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: trimmedUsername, email, password }),
    });

    setIsLoading(false);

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

  const handleLoginGit = () => {
    window.location.href = "http://localhost:3000/api/auth/github";
  };

  if (redirect) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="auth-page">
      <Particles
        particleColors={["#ffffff", "#ffffff"]}
        particleCount={400}
        particleSpread={15}
        speed={0.03}
        particleBaseSize={200}
        moveParticlesOnHover={true}
        // particleHoverFactor={2}
        alphaParticles={false}
        disableRotation={false}
      />
      <div className="auth-container centered-form">
        <h2 className="auth-title">Sign Up</h2>
        <h3 className="auth-subtitle">Create an account and collaborate with your team</h3>
        <form className="auth-form" onSubmit={submit}>

          <label>Username {usernameError && <small className="auth-error">{usernameError}</small>}</label>
          <input
            type="text"
            className={`auth-input ${usernameError ? "input-error" : ""}`}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setUsernameError(""); // ล้าง error เมื่อแก้ไข
            }}
          />
        
          <label>Email {emailError &&  <small className="auth-error">{emailError}</small>}</label>
          <input
            type="email"
            className={`auth-input ${emailError ? "input-error" : ""}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(""); // ล้าง error เมื่อแก้ไข
            }}
            onInvalid={(e) => {
              e.preventDefault(); // ปิดข้อความแจ้งเตือนของเบราว์เซอร์
              setEmailError(" * Invalid email format");
            }}
            onInput={(e) => setEmailError("")} // ล้าง error เมื่อผู้ใช้พิมพ์ใหม่
          />
          
          <label>Password {passwordError && <small className="auth-error">{passwordError}</small>}</label>
          <input
            type="password"
            className={`auth-input ${passwordError ? "input-error" : ""}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError(""); // ล้าง error เมื่อแก้ไข
            }}
          />
          
          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? "Loading..." : "Sign Up"}
          </button>

        </form>
        <p className="auth-text">
          Already have an account? <Link to="/login" className="auth-link">Login</Link>
        </p>

        <div className="auth-divider">OR</div>
        <button className="auth" onClick={handleLogin}>
          <img src={googleLogo} alt="Google Logo" className="logo" />
          Sign in with Google
        </button>
        <button className="auth" onClick={handleLoginGit}>
          <img src={githubLogo} alt="Github Logo" className="logo" />
          Sign in with Github
        </button>
      </div>
    </div>
  );
};

export default Register;