import React from "react";
import { Link } from "react-router-dom";
import "../styles/SideBar.css"; // Add styles for the sidebar


const Sidebar = () => {
  return (
    <div className="sidebar bg-light">
      <ul className="list-group">
        <li className="list-group-item">
          <Link to="/viewBusiness">View Businesses</Link>
        </li>
        <li className="list-group-item">
          <Link to="/manageMarket">Manage Marketing Plans</Link>
        </li>
        <li className="list-group-item">
          <Link to="/viewPost">View Posts</Link>
        </li>
        <li className="list-group-item">
          <Link to="/report">Payment Reports</Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
