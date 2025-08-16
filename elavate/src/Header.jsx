import React from "react";
import { Link, useNavigate } from "react-router-dom";
import './header.css';
import HomeIcon from '@mui/icons-material/Home';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import LocalConvenienceStoreIcon from '@mui/icons-material/LocalConvenienceStore';
import InfoIcon from '@mui/icons-material/Info';
import InputIcon from '@mui/icons-material/Input';
import CircleNotificationsIcon from '@mui/icons-material/CircleNotifications';

const Header = ({ isLoggedIn, handleLogout }) => {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
   
    navigate("/"); // Redirect to the Sign-In page after logout
    handleLogout(); // Perform the logout action (clear session, etc.)
  };

  return (
    <div className="main__header">
      <nav className="navbar navbar-expand-lg">
        <div className="container-fluid">
          <Link className="head">
            Elevate Social
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
            aria-controls="navbarSupportedContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse justify-content-end" id="navbarSupportedContent">
            <ul className="navbar-nav">
              <li className="nav-item">
                <Link className="nav-link" to={isLoggedIn ? "/home" : "/"}>
                  <HomeIcon className="nav-icon" /> Home
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/plan">
                  <LocalConvenienceStoreIcon className="nav-icon" /> Marketing Plan
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/about">
                  <InfoIcon className="nav-icon" /> About
                </Link>
              </li>

              {isLoggedIn ? (
                <>
                  

                  <li className="nav-item">
                    <Link onClick={handleLogoutClick} className="nav-link logout-link">
                      <LogoutIcon className="nav-icon" /> Logout
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to="/signin">
                      <LoginIcon className="nav-icon" /> Log In
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/signup">
                      <InputIcon className="nav-icon" /> Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
