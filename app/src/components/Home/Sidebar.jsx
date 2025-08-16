import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import './headerAdd.css'; // Reuse the same CSS as HeaderAdmin
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AddBoxIcon from '@mui/icons-material/AddBox';
import HistoryIcon from '@mui/icons-material/History';
import EventIcon from '@mui/icons-material/Event';
import MenuIcon from '@mui/icons-material/Menu';

const Sidebar = ({ handleOpenModal }) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const sidebarItems = [
    { title: "My Profile", icon: <AccountCircleIcon />, link: "/profile" },
    {
      title: "Product List",
      icon: <ListAltIcon />,
      action: () => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })
    },
    
    { title: "Post History", icon: <HistoryIcon />, link: "/postedhistory" },
    { title: "Post Scheduling", icon: <EventIcon />, link: "/post-scheduling" },
  ];

  return (
    <div className={`sidebar2 ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      <div className="sidebar2-header">
        <span className="sidebar2-brand">
          {!isCollapsed && "MY BUSINESS"}
        </span>
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          <MenuIcon />
        </button>
      </div>

      <nav className="sidebar2-nav">
        <ul className="sidebar2-list">
          {sidebarItems.map((item, index) => (
            <li
              key={index}
              className="sidebar2-item"
              onClick={() => {
                if (item.link) {
                  navigate(item.link);
                } else if (item.action) {
                  item.action();
                }
              }}
            >
              <div className="sidebar2-link">
                {item.icon}
                <span className="sidebar2-text">{item.title}</span>
              </div>
              <hr className="sidebar-divider" />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
