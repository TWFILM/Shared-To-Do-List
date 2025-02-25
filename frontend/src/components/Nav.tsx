import React from 'react';
import {Link, useFetcher} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import '../static/Nav.css'

const Nav = (props: { email: string, setName: (email: string) => void}) => {
    const logout = async () => {
        await fetch('http://localhost:3000/api/logout', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            credentials: 'include',
        });

        props.setName("");
    }

    let menu;
    const email = props.email || "";

    if (!email) {
        menu = (
            <ul className="navbar-nav bg-transparent ms-auto">
                <li className="nav-item active">
                    <Link to="/login" className="nav-link">Login</Link>
                </li>
                <li className="nav-item active">
                    <Link to="/register" className="nav-link">Register</Link>
                </li>
            </ul>
        )
    } else if (email.length > 0){
        menu = (
            <ul className="navbar-nav bg-transparent ms-auto">
                <li className="nav-item active">
                    <Link to="/login" className="nav-link" onClick={logout}>Logout</Link>
                </li>
            </ul>
        )
    }

    return (
        <nav className="navbar navbar-expand-md navbar-dark bg-dark mb-4 bg-transparent">
            <div className="container-fluid">
                {/* <Link to="/" className="navbar-brand">Home</Link> */}
                <div className="collapse navbar-collapse justify-content-end">
                    {menu}
                </div>
            </div>
        </nav>
    );
};

export default Nav;