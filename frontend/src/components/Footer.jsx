import '../componentStyles/Footer.css';
import { Phone, Mail, GitHub, LinkedIn, YouTube, Instagram } from '@mui/icons-material';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>Contact Us</h3>
          <p><Phone fontSize="small" /> Phone: +91 9876543210</p>
          <p><Mail fontSize="small" /> Email: clate5504@gmail.com</p>
        </div>
        <div className="footer-section">
          <h3>Follow Me</h3>
          <div className="social-links">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer"><GitHub /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><LinkedIn /></a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"><YouTube /></a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><Instagram /></a>
          </div>
        </div>
        <div className="footer-section">
          <h3>About</h3>
          <p>Snuggsy — Where Comfort Meets Confidence in Every Stitch.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2025 Snuggsy. All rights reserved.</p>
      </div>
    </footer>
  );
}
export default Footer;