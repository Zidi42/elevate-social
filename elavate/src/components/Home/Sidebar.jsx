import { FaUserCircle } from "react-icons/fa";

const Sidebar = ({ showSidebar, setShowSidebar, userProfile, navigate, handleOpenModal }) => {
  const sidebarItems = [
    { title: "My Profile", link: "/profile" },
    { title: "Product List", action: () => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' }) },
    { title: "Add Product", action: () => handleOpenModal() },
    { title: "Post History", link: "/postedhistory" },
    { title: "Post Scheduling", link: "/post-scheduling" },
  ];

  return (
    <div className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}>
      <div className="sidebar-profile" onClick={() => setShowSidebar(!showSidebar)}>
        <FaUserCircle className="profile-icon" />
        {showSidebar && <span>Manage Business Profile</span>}
      </div>
      
      {showSidebar && (
        <div className="sidebar-menu">
          {sidebarItems.map((item, index) => (
            <div 
              key={index} 
              className="sidebar-item"
              onClick={() => {
                if (item.link) {
                  navigate(item.link);
                } else if (item.action) {
                  item.action();
                }
                setShowSidebar(false);
              }}
            >
              {item.title}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Sidebar;