import handleAsyncError from '../middleware/handleAsyncError.js';
import crypto from 'crypto';
import HandleError from '../utils/handleError.js';
import User from '../models/userModel.js';
import sendToken from '../utils/jwtToken.js';
import { sendEmail } from '../utils/sendEmail.js';
import cloudinary from 'cloudinary';

// ✅ Register
export const registerUser = handleAsyncError(async (req, res) => {
  const { name, email, password, avatar } = req.body;

  let avatarData = {
    public_id: 'default',
    url: '/images/profile.png',
  };

  if (avatar) {
    const result = await cloudinary.v2.uploader.upload(avatar, {
      folder: 'avatars',
      width: 150,
      crop: 'scale',
    });

    avatarData = {
      public_id: result.public_id,
      url: result.secure_url,
    };
  }

  const user = await User.create({
    name,
    email,
    password,
    avatar: avatarData,
  });

  sendToken(user, 201, res);
});

// ✅ Login
export const loginUser = handleAsyncError(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please enter email and password' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  // ✅ Send cookie
  sendToken(user, 200, res);
});

// ✅ Logout
export const logout = handleAsyncError(async (req, res) => {
  res.cookie('token', null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: 'Successfully Logged out' });
});

// ✅ Forgot Password
export const requestPasswordReset = handleAsyncError(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) return next(new HandleError("User doesn't exist", 400));

  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetURL = `${process.env.FRONTEND_URL}/reset/${resetToken}`;
  const message = `Reset your password using this link: \n\n${resetURL}`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request',
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email}`,
    });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new HandleError('Email could not be sent', 500));
  }
});

// ✅ Reset Password
export const resetPassword = handleAsyncError(async (req, res, next) => {
  const token = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) return next(new HandleError('Token invalid or expired', 400));

  const { password, confirmPassword } = req.body;
  if (password !== confirmPassword) {
    return next(new HandleError("Passwords do not match", 400));
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendToken(user, 200, res);
});

// ✅ Get Logged-in User Details
export const getUserDetails = handleAsyncError(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  res.status(200).json({
    success: true,
    user,
  });
});

// ✅ Update Password
export const updatePassword = handleAsyncError(async (req, res, next) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;
  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.verifyPassword(oldPassword))) {
    return next(new HandleError('Old password is incorrect', 400));
  }

  if (newPassword !== confirmPassword) {
    return next(new HandleError("Passwords do not match", 400));
  }

  user.password = newPassword;
  await user.save();
  sendToken(user, 200, res);
});

// ✅ Update Profile with Cloudinary support
export const updateProfile = handleAsyncError(async (req, res) => {
  const { name, email, avatar } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (avatar && avatar !== user.avatar.url) {
    // Delete old image if not default
    if (user.avatar.public_id !== 'default') {
      await cloudinary.v2.uploader.destroy(user.avatar.public_id);
    }

    // Upload new image
    const result = await cloudinary.v2.uploader.upload(avatar, {
      folder: 'avatars',
      width: 150,
      crop: 'scale',
    });

    user.avatar = {
      public_id: result.public_id,
      url: result.secure_url,
    };
  }

  user.name = name;
  user.email = email;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user,
  });
});

// ✅ Admin: Get all users
export const getUsersList = handleAsyncError(async (req, res) => {
  const users = await User.find();
  res.status(200).json({ success: true, users });
});

// ✅ Admin: Get single user
export const getSingleUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new HandleError("User not found", 400));

  res.status(200).json({ success: true, user });
});

// ✅ Admin: Update user role
export const updateUserRole = handleAsyncError(async (req, res, next) => {
  const { role } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) return next(new HandleError("User not found", 400));

  res.status(200).json({ success: true, user });
});

// ✅ Admin: Delete user
export const deleteUser = handleAsyncError(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new HandleError("User not found", 400));

  await User.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, message: 'User deleted successfully' });
});


