// src/User/Login.jsx
import { useEffect, useState } from 'react';
import '../UserStyles/Form.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, removeErrors, loadUser } from '../features/user/userSlice';
import { toast } from 'react-toastify';

function Login() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { error, loading, isAuthenticated } = useSelector((state) => state.user);

  // Get redirect param from query string
  const redirectParam = new URLSearchParams(location.search).get('redirect');

  // Safe redirect validation:
  // - allow internal routes starting with a single slash ("/foo" or "/foo/bar")
  // - disallow protocol-relative (//evil), absolute URLs (http://... / https://...), or anything not starting with "/"
  const isSafeRedirect = (p) =>
    typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') && !p.includes('://');

  const redirect = isSafeRedirect(redirectParam) ? redirectParam : '/profile';

  const isEmailValid = /\S+@\S+\.\S+/.test(loginEmail);
  const isPasswordValid = loginPassword.length >= 6;

  const loginSubmit = (e) => {
    e.preventDefault();
    if (!isEmailValid) {
      toast.error('Please enter a valid email');
      return;
    }
    if (!isPasswordValid) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    dispatch(login({ email: loginEmail, password: loginPassword }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeErrors());
    }
  }, [error, dispatch]);

  useEffect(() => {
    // When login succeeds, load fresh user data (if necessary) and navigate to the safe redirect.
    if (isAuthenticated) {
      toast.success('Login successful');
      // loadUser is optional if your login thunk already returns user; safe to call to refresh store
      dispatch(loadUser());
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, redirect, dispatch]);

  return (
    <div className="form-container">
      <div className="left-panel">
        <h1>Join the Snuggsy Family</h1>
        <p>Enjoy a delightful shopping experience</p>
        <div className="features">
          <div className="feature">
            <h3>Premium quality clothes</h3>
            <p>Comfort & style – Snuggsy delivers it all.</p>
          </div>
          <div className="feature">
            <h3>Great customer experience</h3>
            <p>Your satisfaction is our priority.</p>
          </div>
          <div className="feature">
            <h3>Trusted team</h3>
            <p>Driven by passion and fashion.</p>
          </div>
        </div>
      </div>
      <div className="right-panel">
        <div className="form-content">
          <form className="form" onSubmit={loginSubmit}>
            <h2>Sign In</h2>
            <div className="input-group">
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            <button
              className="authBtn"
              type="submit"
              disabled={loading || !isEmailValid || !isPasswordValid}
            >
              {loading ? 'Loading...' : 'Sign In'}
            </button>
            <p className="form-links">
              Forgot password? <Link to="/password/forgot">Reset here</Link>
            </p>
            <p className="form-links">
              Don’t have an account? <Link to="/register">Sign up</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
