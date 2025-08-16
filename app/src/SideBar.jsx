import React, { useState } from 'react';
import { Link } from 'react-router-dom'; // If using React Router
import './Sidebar.css'; // Assuming you have a CSS file for styling

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <h2>My App</h2>
        <button className="toggle-btn" onClick={toggleSidebar}>
          {isOpen ? '◀' : '▶'}
        </button>
      </div>

      {/* Sidebar Menu Items */}
      <ul className="sidebar-menu">
        <li>
          <Link to="/dashboard">
            <span className="icon">📊</span>
            {isOpen && <span className="text">Dashboard</span>}
          </Link>
        </li>
        <li>
          <Link to="/profile">
            <span className="icon">👤</span>
            {isOpen && <span className="text">Profile</span>}
          </Link>
        </li>
        <li>
          <Link to="/settings">
            <span className="icon">⚙️</span>
            {isOpen && <span className="text">Settings</span>}
          </Link>
        </li>
        <li>
          <Link to="/messages">
            <span className="icon">✉️</span>
            {isOpen && <span className="text">Messages</span>}
          </Link>
        </li>
      </ul>

      {/* Sidebar Footer (optional) */}
      {isOpen && (
        <div className="sidebar-footer">
          <p>© 2023 My App</p>
        </div>
      )}
    </div>
  );
};

export default Sidebar;