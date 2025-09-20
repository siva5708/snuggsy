import { useEffect, useState } from 'react';
import '../UserStyles/Form.css';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSelector, useDispatch } from 'react-redux';
import { register, removeErrors, removeSuccess } from '../features/user/userSlice';

function Register() {
  const [user, setUser] = useState({ name: '', email: '', password: '' });
  const [avatar, setAvatar] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('/images/profile.png');

  const { name, email, password } = user;
  const { success, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const registerDataChange = (e) => {
    if (e.target.name === 'avatar') {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(e.target.files[0]);
    } else {
      setUser({ ...user, [e.target.name]: e.target.value });
    }
  };

  const registerSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Please fill out all required fields', { position: 'top-center' });
      return;
    }

    const myForm = new FormData();
    myForm.set('name', name);
    myForm.set('email', email);
    myForm.set('password', password);
    myForm.set('avatar', avatar);
    dispatch(register(myForm));
  };

  useEffect(() => {
    if (error) {
      toast.error(error, { position: 'top-center' });
      dispatch(removeErrors());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success('Registration Successful', { position: 'top-center' });
      dispatch(removeSuccess());
      navigate('/login');
    }
  }, [success, dispatch, navigate]);

  return (
    <div className="form-container">
      {/* Left Panel: Quotes */}
      <div className="left-panel">
        <h1>Join the Snuggsy Family</h1>
        <p>Where comfort meets confidence</p>
        <div className="features">
          <div className="feature">
            <h3>Premium Quality</h3>
            <p>Clothes made with care and class.</p>
          </div>
          <div className="feature">
            <h3>Comfort & Style</h3>
            <p>Comfort is not a luxury — it’s a lifestyle. And Snuggsy is your passport to it.</p>
          </div>
          <div className="feature">
            <h3>5-Star Experience</h3>
            <p>Your smile is our style goal.</p>
          </div>
          <div className="feature">
            <h3>Trusted by Thousands</h3>
            <p>You're in good company.</p>
          </div>
          <div className="feature">
            <h3>Fashion for Life</h3>
            <p>Designs that speak your vibe.</p>
          </div>
        </div>
      </div>

      {/* Right Panel: Form */}
      <div className="right-panel">
        <div className="form-content">
          <form className="form" onSubmit={registerSubmit} encType="multipart/form-data">
            <h2>Sign Up</h2>
            <div className="input-group avatar-group">
              <input type="file" name="avatar" accept="image/*" onChange={registerDataChange} />
              <img src={avatarPreview} alt="Avatar Preview" className="avatar" />
            </div>
            <div className="input-group">
              <input
                type="text"
                placeholder="Username"
                name="name"
                value={name}
                onChange={registerDataChange}
              />
            </div>
            <div className="input-group">
              <input
                type="email"
                placeholder="Email"
                name="email"
                value={email}
                onChange={registerDataChange}
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Password"
                name="password"
                value={password}
                onChange={registerDataChange}
              />
            </div>
            <button className="authBtn" type="submit">
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
            <p className="form-links">
              Already have an account? <Link to="/login">Sign in here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
