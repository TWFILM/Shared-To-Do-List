import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaSignInAlt, FaUserPlus } from "react-icons/fa"; // Import icons
import "bootstrap/dist/css/bootstrap.min.css";
import "../static/Nav.css";

const Nav = ({ email, avatar, setName, setShowProfileModal }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const handleLogout = async () => {
        try {
            await fetch("http://localhost:3000/api/logout", { 
                method: "POST", 
                credentials: "include" 
            });

            setName(""); 
            navigate("/login"); 
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const closeDropdown = () => {
        setDropdownOpen(false);
    };

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                closeDropdown(); 
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <nav className="navbar navbar-expand navbar-dark bg-dark mb-4 bg-transparent">
            <div className="container-fluid justify-content-end">
                <div className="avatar-container" ref={dropdownRef}>
                    <img
                        src={avatar || "https://ui-avatars.com/api/?name=User"}
                        alt="User Avatar"
                        className="nav-user-avatar"
                        referrerPolicy="no-referrer"
                        onClick={toggleDropdown}
                        style={{ cursor: "pointer" }}
                    />

                    {dropdownOpen && (
                        <div className="dropdown-menu-custom">
                            {!email ? (
                                <>
                                    <Link to="/login" className="dropdown-item" onClick={closeDropdown}>
                                        <FaSignInAlt className="me-2" /> Login
                                    </Link>
                                    <Link to="/register" className="dropdown-item" onClick={closeDropdown}>
                                        <FaUserPlus className="me-2" /> Register
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <button className="dropdown-item" onClick={() => { 
                                        setShowProfileModal(true);
                                        closeDropdown();
                                    }}>
                                        <FaUser className="me-2" /> Profile
                                    </button>
                                    <button className="dropdown-item" onClick={() => {
                                        closeDropdown(); 
                                        handleLogout();
                                    }}>
                                        <FaSignOutAlt className="me-2" /> Logout
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Nav;