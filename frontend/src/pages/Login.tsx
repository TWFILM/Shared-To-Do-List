import React, { SyntheticEvent, useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import Particles from "../react-bits/Backgrounds/Particles/Particles";
import "../static/Auth.css";
import googleLogo from "../assets/google-logo.svg";
import githubLogo from "../assets/github-logo.svg";

const Login = (props: {
  setName: (name: string) => void;
  fetchUser: () => void;
}) => {
  useEffect(() => {
    document.title = "Todo-List - Login";
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirect, setRedirect] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: SyntheticEvent) => {
    e.preventDefault();

    let valid = true;
    setEmailError("");
    setPasswordError("");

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

    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    setIsLoading(false);

    const result = await response.json();

    if (response.ok) {
      props.fetchUser();
      setRedirect(true);
    } else {
      if (result.error) {
        if (result.error === "User not found") {
          setEmailError(" * No account found with this email.");
        }

        if (result.error === "Incorrect password") {
          setPasswordError(" * Incorrect password. Please try again.");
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
    return <Navigate to="/home" />;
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
        <h2 className="auth-title">Sign In</h2>
        <h3 className="auth-subtitle">Login and collaborate with your team</h3>
        <form className="auth-form" onSubmit={submit}>
          <label>
            Email{" "}
            {emailError && <small className="auth-error">{emailError}</small>}
          </label>
          <input
            type="email"
            className={`auth-input ${emailError ? "input-error" : ""}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onInvalid={(e) => {
              e.preventDefault(); // ปิดข้อความแจ้งเตือนของเบราว์เซอร์
              setEmailError(" * Invalid email format");
            }}
          />

          <label>
            Password{" "}
            {passwordError && (
              <small className="auth-error">{passwordError}</small>
            )}
          </label>
          <input
            type="password"
            className={`auth-input ${passwordError ? "input-error" : ""}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? "Loading..." : "Login"}
          </button>
        </form>
        <p className="auth-text">
          Don't have an account?{" "}
          <Link to="/register" className="auth-link">
            Sign Up
          </Link>
        </p>
        <div className="auth-divider">OR</div>
        <button className="auth" onClick={handleLogin}>
          <img src={googleLogo} alt="Google Logo" className="logo" />
          Sign in with Google
        </button>
        <button className="auth" onClick={handleLoginGit}>
          <img src={githubLogo} alt="Github Logo" className="logo" /> Sign in with Github
        </button>
      </div>
    </div>
  );
};

export default Login;
