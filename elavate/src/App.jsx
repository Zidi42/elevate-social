import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";  // Added Navigate for protected redirects
import HomePage from "./HomePage";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import Header from "./Header";
import Footer from "./Footer";
import AboutUs from "./AboutUs";
import Notifications from "./Notifications";
import MarketingPlan from "./MarketingPlan";
import Home from "./Home";
import ProductList from "./ProductList";
import AddProduct from "./AddProduct";
import ProductDetail from "./ProductDetail";
import ContentPage from "./ContentPage";
import EditProduct from "./EditProduct";
import SchedulePost from "./SchedulePost";
import UserEditProfile from "./UserEditProfile";
import CustomizePlan from "./CustomizePlan";
import PostedHistory from "./PostedHistory";
import ScheduleHistory from "./ScheduleHistory";
import ContentImagePage from "./ContentImagePage";
import ContentImage from "./ContentImage";
import AdminSignIn from "./AdminSignIn";
import AdminDashboard from "./components/AdminDashboard";
import HeaderAdmin from "./HeaderAdmin";
import AddMarketingPlan from "./components/AddMarketingPlan";
import ManageMarketingPlans from "./components/ManageMarketingPlans";
import ViewBusinesses from "./components/ViewBusinesses";
import PaymentReports from "./components/PaymentReports";
import ViewPosts from "./components/ViewPosts";
import Adminforgetpassword from "./adminforgetpassword"
import 'bootstrap/dist/css/bootstrap.css';
import SuccessPage from "./SuccessPage";
import IntegrateSocial from "./IntegrateSocial";
import FbRedirect from './components/fb integration/FbRedirect'
import Callback from './components/fb integration/Callback'
import Dashboard from "./components/fb integration/Dashboard"

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();

  // Check authentication on page load
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const adminToken = localStorage.getItem("adminAuthToken");

    if (token) setIsLoggedIn(true);
    if (adminToken) setIsAdmin(true);
  }, []);

  const handleLogin = (token) => {
    localStorage.setItem("authToken", token);
    setIsLoggedIn(true);
  };
  
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("email");
    setIsLoggedIn(false);
  };

  const handleAdminLogin = (token) => {
    localStorage.setItem("adminAuthToken", token);
    setIsAdmin(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("adminAuthToken");
    localStorage.removeItem("email");
    setIsAdmin(false);
  };

  const pathsToHideHeader = ["/admin"];
  const shouldShowAdminHeader = () => isAdmin && location.pathname !== "/admin";
  const shouldShowUserHeader = () => !isAdmin && !pathsToHideHeader.includes(location.pathname);

  // Protected Route component (redirects if not logged in)
  const ProtectedRoute = ({ children }) => {
    if (!isLoggedIn) {
      return <Navigate to="/signin" />;
    }
    return children;
  };

  // Protected Route for Admin (redirects if not an admin)
  const AdminProtectedRoute = ({ children }) => {
    if (!isAdmin) {
      return <Navigate to="/admin" />;
    }
    return children;
  };

  return (
    <>
      {/* Conditionally render headers */}
      {shouldShowAdminHeader() && <HeaderAdmin handleLogout={handleAdminLogout} />}
      {shouldShowUserHeader() && <Header isLoggedIn={isLoggedIn} handleLogout={handleLogout} />}

      <main>
        <Routes>
          {/* Non-logged-in routes */}
          {!isLoggedIn && (
            <>
              
              <Route path="/signin" element={<SignIn onLogin={handleLogin} />} />
              <Route path="/signup" element={<SignUp />} />
            </>
          )}

          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/notify" element={<Notifications />} />
          <Route path="/forget" element={<Adminforgetpassword />} />
          <Route path="/plan" element={<MarketingPlan isLoggedIn={isLoggedIn} />} />

          {/* Logged-in user routes */}
          {isLoggedIn && (
            <>
              <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/product" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
              <Route path="/add" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
              <Route path="/content" element={<ProtectedRoute><ContentPage /></ProtectedRoute>} />
              <Route path="/edit" element={<ProtectedRoute><EditProduct /></ProtectedRoute>} />
              <Route path="/plan/success" element={<ProtectedRoute><SuccessPage /></ProtectedRoute>} />
              <Route path="/integrate-social" element={<ProtectedRoute><IntegrateSocial /></ProtectedRoute>} />
              <Route path="/detail" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
              <Route path="/schedule-post" element={<ProtectedRoute><SchedulePost /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><UserEditProfile /></ProtectedRoute>} />
              <Route path="/postedhistory" element={<ProtectedRoute><PostedHistory /></ProtectedRoute>} />
              <Route path="/post-scheduling" element={<ProtectedRoute><ScheduleHistory /></ProtectedRoute>} />
              <Route path="/image" element={<ProtectedRoute><ContentImagePage /></ProtectedRoute>} />
              <Route path="/content-image" element={<ProtectedRoute><ContentImage /></ProtectedRoute>} />
              <Route path="/customize" element={<ProtectedRoute><CustomizePlan /></ProtectedRoute>} />
              <Route path= "/facebook-redirect" element = {<ProtectedRoute><FbRedirect /></ProtectedRoute>} />
              <Route path= "/callback" element = {<ProtectedRoute><Callback /></ProtectedRoute>} />
              <Route path= "/dashboard" element = {<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            </>
          )}

          {/* Admin routes */}
          {isAdmin && (
            <>
              <Route path="/admin-dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
              <Route path="/addMarket" element={<AdminProtectedRoute><AddMarketingPlan /></AdminProtectedRoute>} />
              <Route path="/manageMarket" element={<AdminProtectedRoute><ManageMarketingPlans /></AdminProtectedRoute>} />
              <Route path="/report" element={<AdminProtectedRoute><PaymentReports /></AdminProtectedRoute>} />
              <Route path="/viewBusiness" element={<AdminProtectedRoute><ViewBusinesses /></AdminProtectedRoute>} />
              <Route path="/viewPost" element={<AdminProtectedRoute><ViewPosts /></AdminProtectedRoute>} />
            </>
          )}

          {/* Admin SignIn Route */}
          <Route path="/admin" element={<AdminSignIn onLogin={handleAdminLogin} />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
};

export default App;
