// components/Home/UserProfile.js
import React from 'react';
import { FaUserCircle } from 'react-icons/fa';

const UserProfile = ({ userProfile}) => {
  if (!userProfile) return null;

  return (
    <div className="subscription-status premium">
     
        
        <h3>{userProfile.businessName || 'Your Business'}</h3>

      
      <div className="profile-details">
         <p><strong>Name:</strong> {userProfile.yourName}</p>
        <p><strong>Email:</strong> {userProfile.businessEmail}</p>
        <p><strong>Contact:</strong> {userProfile.contactNumber}</p>
        
      </div>
    </div>
  );
};

export default UserProfile;