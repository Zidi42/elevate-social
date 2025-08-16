import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/ViewPosts.css";

const ViewPosts = () => {
  const [postsByUser, setPostsByUser] = useState({});
  const [selectedUserEmail, setSelectedUserEmail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://localhost:5000/posted/api/posts")
      .then((res) => {
        const grouped = res.data.reduce((acc, post) => {
          const email = post.email || "unknown@example.com";
          if (!acc[email]) acc[email] = [];
          acc[email].push(post);
          return acc;
        }, {});
        setPostsByUser(grouped);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch posts:", err);
        setLoading(false);
      });
  }, []);

  const handleUserClick = (email) => {
    setSelectedUserEmail(email);
  };

  const selectedPosts = selectedUserEmail ? postsByUser[selectedUserEmail] || [] : [];

  return (
    <div className="view-posts-container">
      <div className="header-container">
        <h1>Social Media Posts</h1>
        <p className="section-description">View and manage user social media content</p>
      </div>

      {loading ? (
        <p>Loading posts...</p>
      ) : (
        <>
          <div className="users-grid">
            {Object.entries(postsByUser).map(([email, posts]) => (
              <div
                key={email}
                className={`user-card ${selectedUserEmail === email ? "active" : ""}`}
                onClick={() => handleUserClick(email)}
              >
                <div className="user-header">
                  <div className="avatar-container">
                    <div className="profile-initial">{email.charAt(0).toUpperCase()}</div>
                  </div>
                  <h3 className="user-name">{email}</h3>
                  <div className="post-count">{posts.length} posts</div>
                </div>
              </div>
            ))}
          </div>

          {selectedUserEmail && (
            <div className="posts-section">
              <div className="section-header">
                <h2>{selectedUserEmail}'s Posts</h2>
              </div>
              <div className="posts-grid">
                {selectedPosts.map((post, index) => {
                  const messageContent =
                    typeof post.message === "string"
                      ? post.message
                      : post.message?.content || "[Invalid message format]";
                  return (
                    <div key={index} className="post-card">
                      <div className="post-media">
                        <img
                          src={
                            post.image_url ||
                            "https://dummyimage.com/600x400/cccccc/000000.png&text=No+Image"
                          }
                          onError={(e) => {
                            e.target.src = "https://dummyimage.com/600x400/cccccc/000000.png&text=No+Image";
                          }}
                          alt="Post"
                          className="post-image"
                        />
                        <div
                          className={`platform-tag platform-${(post.platform || "unknown").toLowerCase()}`}
                        >
                          {post.platform || "Unknown"}
                        </div>
                      </div>
                      <div className="post-details">
                        <h5 className="post-content">{messageContent}</h5>
                        <div className="post-meta">
                          <span className="post-date">
                            <svg className="calendar-icon" viewBox="0 0 24 24">
                              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 
                                1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 
                                16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 
                                0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 
                                0h-2v2h2v-2z" />
                            </svg>
                            {new Date(post.posted_at).toLocaleDateString()}{" "}
                            {new Date(post.posted_at).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ViewPosts;
