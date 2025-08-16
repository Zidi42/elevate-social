import React from "react";
import './footer.css';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import XIcon from '@mui/icons-material/X';

const Footer = () => {
  return (
<footer
  className='text-center text-white' style={{ backgroundColor: '#1e3a8a' }}>
      <div className="container-fluid p-4 pb-0">
        <section className="mb-4 social-buttons">
          <a href="#" className="btn-floating m-1 facebook">
            <FacebookIcon />
          </a>
          <a href="#" className="btn-floating m-1 twitter">
            <XIcon />
          </a>
          <a href="#" className="btn-floating m-1 instagram">
            <InstagramIcon />
          </a>
          <a href="#" className="btn-floating m-1 youtube">
            <YouTubeIcon />
          </a>
        </section>
      </div>

      <div className="text-center p-3 footer-bottom-bar">
        &copy; 2025 Elevate Social, INC.
      </div>
    </footer>
  );
};

export default Footer;
