import React from 'react';
import './AboutUs.css';

const AboutUs = () => {
  return (
    <div id="about-us-container">
      {/* Hero Section */}
      <div id="about-hero">
        <img 
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" 
          alt="Company Background" 
          id="hero-background" 
        />
        <div id="hero-overlay">
          <div id="hero-content">
            <h1>About Our Website</h1>
            <p>Driving innovation and excellence</p>
          </div>
        </div>
      </div>

      <div id="about-content">
        {/* Our Story Section */}
        <section id="our-story">
          <div id="section-content">
            <h2>Our Story</h2>
            <p>
              Success isn't just about working harder; it's about working smarter. With the right tools, like ElevateSocial, you can unlock your business's full potential. Automate the routine, focus on the strategic, and elevate your success.
            </p>
            <p>
              "With the right tools, like ElevateSocial, you can turn every effort into an opportunity for growth and success."
            </p>
          </div>
          <div id="section-image">
            <img 
              src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80" 
              alt="Our Company History" 
              id="story-image" 
            />
          </div>
        </section>

        {/* Our Mission Section */}
        <section id="our-mission">
          <h2>Our Mission</h2>
          <div id="mission-cards">
            <div className="mission-card">
              <div className="card-icon">💡</div>
              <h3>Innovate</h3>
              <p>We empower your business to stay ahead by delivering cutting-edge social media marketing solutions.</p>
            </div>
            <div className="mission-card">
              <div className="card-icon">🤝</div>
              <h3>Collaborate</h3>
              <p>We believe in the power of seamless integration and strong partnerships to drive your business forward.</p>
            </div>
            <div className="mission-card">
              <div className="card-icon">🌍</div>
              <h3>Impact</h3>
              <p>We strive to create meaningful connections and drive positive change through powerful social media marketing.</p>
            </div>
          </div>
        </section>

        {/* Meet The Team Section */}
        <section id="our-team">
          <h2>Meet The Team</h2>
          <div id="team-members-container">
            <div id="team-members-row">
              <div className="team-member">
                <img 
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80" 
                  alt="Team Member" 
                  className="team-member-image" 
                />
                <h3>Waqar Farooq</h3>
                <p className="position">CEO & Founder</p>
                <p className="bio">From Gift University</p>
              </div>
              <div className="team-member">
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80" 
                  alt="Team Member" 
                  className="team-member-image" 
                />
                <h3>Ahmer Sajjad</h3>
                <p className="position">CTO</p>
                <p className="bio">From Gift University.</p>
              </div>
              <div className="team-member">
                <img 
                  src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80" 
                  alt="Team Member" 
                  className="team-member-image" 
                />
                <h3>M Riyan Bashir</h3>
                <p className="position">Head of Design</p>
                <p className="bio">From Gift University.</p>
              </div>
              <div className="team-member">
                <img 
                  src="https://images.unsplash.com/photo-1480429370139-e0132c086e2a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=688&q=80" 
                  alt="Team Member" 
                  className="team-member-image" 
                />
                <h3>M Zahid</h3>
                <p className="position">Marketing Director</p>
                <p className="bio">From Gift University</p>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values Section */}
        <section id="our-values">
          <h2>Our Core Values</h2>
          <div id="values-list">
            <div className="value-item">
              <h3>Integrity</h3>
              <p>We do what's right, even when no one is watching.</p>
            </div>
            <div className="value-item">
              <h3>Excellence</h3>
              <p>We strive for the highest quality in everything we do.</p>
            </div>
            <div className="value-item">
              <h3>Customer Focus</h3>
              <p>Our customers are at the heart of every decision.</p>
            </div>
            <div className="value-item">
              <h3>Innovation</h3>
              <p>We embrace change and continuous improvement.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;