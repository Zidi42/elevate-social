// components/Home/SubscriptionStatus.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
const SubscriptionStatus = ({ subscriptionInfo }) => {
  const navigate = useNavigate();
  if (!subscriptionInfo?.subscribed) {
    return (
      <div className="subscription-status free-tier">
        <button 
        className="upgrade-button" 
        onClick={() => navigate('/plan')}
      >
        Upgrade Plan
      </button>
      </div>
    );
  }

  return (
    <div className="subscription-status premium">
      <h3>Premium Plan Active</h3>
          <div className="info-item">
            <span>Plan:</span>
            <span>{subscriptionInfo.num_posts} posts</span>
          </div>
          <div className="info-item">
            <span>Remaining:</span>
            <span>{subscriptionInfo.num_posts - subscriptionInfo.posts_used}</span>
          </div>
          <div className="info-item">
            <span>Expiry:</span>
            <span>{new Date(subscriptionInfo.expiry_date).toLocaleDateString()}</span>
          </div>
       
    </div>
  );
};

export default SubscriptionStatus;