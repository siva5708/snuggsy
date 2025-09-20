import { useEffect, useState } from 'react';
import '../UserStyles/Form.css';
import PageTitle from '../components/PageTitle';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  removeErrors,
  removeSuccess,
  resetPassword,
} from '../features/user/userSlice';
import { toast } from 'react-toastify';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { success, loading, error } = useSelector((state) => state.user);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const resetPasswordSubmit = (e) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      return toast.error('All fields are required', {
        position: 'top-center',
        autoClose: 3000,
      });
    }

    if (password !== confirmPassword) {
      return toast.error('Passwords do not match', {
        position: 'top-center',
        autoClose: 3000,
      });
    }

    dispatch(resetPassword({ token, userData: { password, confirmPassword } }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error, { position: 'top-center', autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (success) {
      toast.success('Password Reset Successful', {
        position: 'top-center',
        autoClose: 3000,
      });
      dispatch(removeSuccess());
      navigate('/login');
    }
  }, [success, dispatch, navigate]);

  return (
    <>
      <PageTitle title="Reset Password" />
      <div className="container form-container">
        <div className="form-content">
          <form className="form" onSubmit={resetPasswordSubmit}>
            <h2>Reset Password</h2>
            <div className="input-group">
              <input
                type="password"
                placeholder="Enter your new Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="authBtn" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default ResetPassword;