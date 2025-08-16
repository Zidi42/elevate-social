import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import './headerAd.css';
import BusinessIcon from '@mui/icons-material/Business';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SummarizeIcon from '@mui/icons-material/Summarize';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';

const HeaderAdmin = ({ handleLogout }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    handleLogout();
    navigate("/");
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="admin-sidebar-header">
        <Link className="admin-sidebar-brand" to="/">
          {!isCollapsed && "ELEVATE SOCIAL"}
        </Link>
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          <MenuIcon />
        </button>
      </div>

      <nav className="admin-sidebar-nav">
        <ul className="admin-sidebar-list">
          <li className="admin-sidebar-item">
            <Link className="admin-sidebar-link" to="/viewBusiness">
              <BusinessIcon className="admin-sidebar-icon" />
              <span className="admin-sidebar-text">View Businesses</span>
            </Link>
          </li>
          <hr className="sidebar-divider" />

          <li className="admin-sidebar-item">
            <Link className="admin-sidebar-link" to="/manageMarket">
              <AssessmentIcon className="admin-sidebar-icon" />
              <span className="admin-sidebar-text">Marketing Plans</span>
            </Link>
          </li>
          <hr className="sidebar-divider" />

          <li className="admin-sidebar-item">
            <Link className="admin-sidebar-link" to="/viewPost">
              <SummarizeIcon className="admin-sidebar-icon" />
              <span className="admin-sidebar-text">View Posts</span>
            </Link>
          </li>
          <hr className="sidebar-divider" />

          <li className="admin-sidebar-item">
            <Link className="admin-sidebar-link" to="/report">
              <SummarizeIcon className="admin-sidebar-icon" />
              <span className="admin-sidebar-text">Payment Reports</span>
            </Link>
          </li>
          <hr className="sidebar-divider" />

          <li className="admin-sidebar-item">
            <Link onClick={handleLogoutClick} className="admin-sidebar-link admin-logout-link">
              <LogoutIcon className="admin-sidebar-icon" />
              <span className="admin-sidebar-text">Logout</span>
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default HeaderAdmin;
