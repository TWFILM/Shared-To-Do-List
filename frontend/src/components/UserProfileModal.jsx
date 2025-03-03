import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "../static/UserProfileModal.css";

function UserProfileModal({ show, onHide, user, onSave }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const isLocalUser = user.login_method === "local";
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleClose = () => {
    setIsEditing(false); // ✅ กลับสู่โหมดปกติเมื่อปิด
    setPassword(""); // ✅ ล้างรหัสผ่านเมื่อปิด
    onHide();
  };

  const checkEmailExists = async (email) => {
    try {
        const response = await fetch(`http://localhost:3000/api/check-email?email=${email}`);
        const result = await response.json();
        return result.exists; // ✅ คืนค่า true ถ้าอีเมลซ้ำ
    } catch (error) {
        console.error("Error checking email:", error);
        return false; // ถ้าเกิด error ให้ถือว่าอีเมลไม่ซ้ำ
    }
  };

  // ✅ ฟังก์ชันตรวจสอบรูปแบบอีเมล
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = async (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);

    if (!validateEmail(newEmail)) {
        setEmailError("Invalid email format");
    } else {
        const emailExists = await checkEmailExists(newEmail);
        if (emailExists && newEmail !== user.email) {
            setEmailError("Email is already in use"); // ✅ แจ้งเตือนถ้าอีเมลถูกใช้แล้ว
        } else {
            setEmailError(""); // ✅ ล้าง error ถ้าอีเมลสามารถใช้ได้
        }
    }
  };

  const handleSave = async () => {
    const trimmedUsername = username.trim(); // ✅ ตัด space หน้า-หลัง
    if (!trimmedUsername) {
        setError("Username cannot be empty or spaces only.");
        return;
    }

    if (isLocalUser && !password) {
        setError("Please enter your password to confirm changes.");
        return;
    }

    if (emailError) {
        setError("Please fix errors before saving.");
        return;
    }

    setError("");
    setLoading(true);

    try {
        const response = await fetch("http://localhost:3000/api/user/update", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ username: trimmedUsername, email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Failed to update profile");
        }

        console.log("Profile updated:", data);
        await onSave().then(() => {
          setTimeout(() => {
              handleClose();
          }, 500);
        });
    } catch (error) {
        setError(error.message);
    } finally {
        setLoading(false); // ✅ หยุด Loading หลังจากอัปเดตเสร็จ
        setPassword("")
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered className="user-profile-modal">
      <Modal.Body>
        {/* ปุ่มปิดมุมขวาบน */}
        <h4>{isEditing ? "Edit Profile" : "Profile"}</h4>
        <button className="close-button" onClick={handleClose}>✖</button>

        <div className="profile-container">
          {/* Avatar ด้านซ้าย */}
          <div className="avatar-section">
            <img src={user.avatar} alt="User Avatar" className="modal-avatar" />
          </div>

          {/* ช่องข้อมูลด้านขวา */}
          <div className="info-section">
            <Form.Group>
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                readOnly={!isEditing}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={handleEmailChange}
                className={emailError ? "input-error" : ""}
                readOnly={!isLocalUser}
              />
              {emailError && <p className="error-text">{emailError}</p>}
            </Form.Group>

            {/* Confirm Password (แสดงเฉพาะผู้ใช้ Local) */}
            {isLocalUser && isEditing && (
              <Form.Group>
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Form.Group>
            )}
            {error && <p className="error-text">{error}</p>}
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        {isLocalUser && !isEditing && (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)} // ✅ เปิด Edit Mode
          >
            Edit Profile
          </button>
        )}

        {isLocalUser && isEditing && (
          <button 
            className={`save-button ${loading ? "loading" : ""}`} 
            onClick={handleSave} 
            disabled={loading || emailError} 
          >
            {loading ? "Loading..." : "Save"}
          </button>
        )}
      </Modal.Footer>

    </Modal>
  );
}

export default UserProfileModal;
