import { useState, useEffect } from "react";
import TaskCard from "../components/Taskcard";
import Projectcard from "../components/Projectcard";
import "../static/App.css";
import CalendarApp from "../components/CalendarApp";
import UserProfileModal from "../components/UserProfileModal";

function App({ isSidebarOpen, username: initialUsername, avatar: initialAvatar, email: initialEmail, login_method }) {
  const [username, setUsername] = useState(initialUsername);
  const [email, setEmail] = useState(initialEmail);
  const [avatar, setAvatar] = useState(initialAvatar);
  const [currentDate, setCurrentDate] = useState("");
  const [greeting, setGreeting] = useState("");
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    document.title = "Todo-List - Home";
    const now = new Date();
    const options = { weekday: "long", month: "long", day: "numeric" };
    setCurrentDate(now.toLocaleDateString("en-US", options));

    const hours = now.getHours();
    if (hours < 12) {
      setGreeting("Good morning");
    } else if (hours < 18) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }

    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
        const response = await fetch("http://localhost:3000/api/user", {
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        });

        const content = await response.json();
        if (content) {
            setUsername(content.username);  // ✅ แก้ไขให้ `setUsername` ใช้งานได้
            setEmail(content.email);
            setAvatar(content.avatar);
        }
        console.log("User updated:", content);
    } catch (error) {
        console.error("Error fetching updated user:", error);
    }
  };

  const handleSaveProfile = async () => {
      await fetchUser(); // ✅ รีเฟรชข้อมูลหลังจากอัปเดตเสร็จ
  };

  return (
    <div className="app-container">
      <div
        className={`main-content ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        {/* greeting */}
        <div className="greeting">
          <p>{currentDate}</p>
          <div className="user-info">
            {avatar && (
              <img
                src={avatar}
                alt="User Avatar"
                className="user-avatar"
                referrerPolicy="no-referrer"
                onClick={() => setShowUserModal(true)}
                style={{ cursor: "pointer" }}
              />
            )}
            <h2>
              {greeting}, {username}
            </h2>
          </div>
        </div>

        {/* Buttons */}
        <div className="cards-container">
          <TaskCard />
          <Projectcard />
        </div>
        <div className="cards-container">
          <CalendarApp />
        </div>
      </div>

      {/* ✅ ใช้ Modal ใหม่ */}
      <UserProfileModal
        show={showUserModal}
        onHide={() => setShowUserModal(false)}
        user={{ username, email, avatar, login_method }}
        onSave={handleSaveProfile}
      />
    </div>
  );
}

export default App;
