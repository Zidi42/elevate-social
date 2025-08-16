// components/Home/WelcomeHeader.js
import React from 'react';
import UserProfile from './UserProfile';
import SubscriptionStatus from './SubscriptionStatus';

const WelcomeHeader = ({ userProfile, subscriptionInfo }) => {
  return (
    <div className="welcome-header">
      <div className="welcome-message">
        <h1>Welcome Back!</h1>
        <p>Here's what's happening with your business today.</p>
      </div>
      
      <div className="profile-section">
        <UserProfile userProfile={userProfile} />
        <SubscriptionStatus subscriptionInfo={subscriptionInfo} />
      </div>
    </div>
  );
};

export default WelcomeHeader;