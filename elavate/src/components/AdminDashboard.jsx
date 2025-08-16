import React, { useState } from "react";
import HeaderAdmin from "../HeaderAdmin";
import ViewBusinesses from "./ViewBusinesses";
import "../styles/AdminDashboard.css"; // Make sure to create this

const AdminDashboard = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="admin-dashboard">
      <HeaderAdmin
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />
      <div className={`main-content ${isCollapsed ? "expanded" : ""}`}>
        <ViewBusinesses />
      </div>
    </div>
  );
};

export default AdminDashboard;
