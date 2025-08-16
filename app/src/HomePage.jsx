import React from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/signin");
  };

  return (
    <div id="homepage-container">
      {/* Hero Section */}
      <section className="section hero-section">
        <div className="container">
          <div className="hero-content animate">
            <div className="hero-text">
              <h1>Streamline Your Social Media Posting</h1>
              <p>
                Manage all your social platforms in one place. Create, schedule, and publish 
                content directly to your networks with our powerful all-in-one solution.
              </p>
              <button className="btn btn-primary" onClick={handleGetStarted}>
                Get Started
              </button>
            </div>
            <div className="hero-image-container animate delay-1">
              <img
                src="https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1074&q=80"
                alt="Social Media Management"
                className="hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="section testimonial bg-dark">
        <div className="container text-center">
          <div className="animate">
            <blockquote>
              "This platform has transformed how we manage our social media. Being able to post 
              directly to all platforms from one dashboard has saved us countless hours!"
            </blockquote>
           
          </div>
          <div className="community-stats animate delay-1">
            <h3>Trusted by multiple businesses for their social media needs</h3>
           
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section features">
        <div className="container">
          <div className="section-header animate">
            <h2>Powerful Posting Features</h2>
            <p>Everything you need to manage your social media efficiently</p>
          </div>
          <div className="features-grid">
            {[
              {
                icon: "📱",
                title: "Multi-Platform Posting",
                description: "Post directly to Facebook, Instagram, Twitter, LinkedIn and more from a single dashboard."
              },
              {
                icon: "⏱️",
                title: "Smart Scheduling",
                description: "Automate your posting schedule with our intelligent content calendar."
              },
              {
                icon: "🖼️",
                title: "Media Library",
                description: "Store and organize all your social media assets in one convenient place."
              }
            ].map((feature, index) => (
              <div key={index} className={`feature-card animate delay-${index + 1}`}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Decisions Section */}
      <section className="section business-decisions">
        <div className="container">
          <div className="split-section">
            <div className="split-content animate">
              <h2>Unified Social Media Management</h2>
              <p>
                Say goodbye to logging into multiple platforms. Our solution lets you publish 
                content across all your social networks simultaneously, saving you time and 
                ensuring consistent messaging.
              </p>
              <div className="feature-list">
                {[
                  "Direct publishing to all major platforms",
                  "Bulk upload and scheduling",
                  "Team collaboration features",
                  "Content approval workflows"
                ].map((item, index) => (
                  <div key={index} className="feature-item">
                    <span className="checkmark">✓</span> {item}
                  </div>
                ))}
              </div>
             
            </div>
            <div className="split-image animate delay-1">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" 
                alt="Social Media Dashboard" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* AI Marketing Section */}
      <section className="section ai-marketing ">
        <div className="container">
          <div className="split-section">
            <div className="split-content animate">
              <h2>Smart Posting Recommendations</h2>
              <p>
                Our AI analyzes your audience behavior to suggest optimal posting times and 
                content types that will maximize your engagement and reach.
              </p>
              <div className="feature-list">
                {[
                  "Automated best-time-to-post suggestions",
                  "Content performance predictions",
                  "Hashtag recommendations",
                  "Post format optimization"
                ].map((item, index) => (
                  <div key={index} className="feature-item">
                    <span className="checkmark">✓</span> {item}
                  </div>
                ))}
              </div>
              <button className="btn btn-primary">Try Smart Posting</button>
            </div>
            <div className="split-image animate delay-1">
              <img
                src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%253D%253D&auto=format&fit=crop&w=1332&q=80"
                alt="AI Social Media Technology"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;