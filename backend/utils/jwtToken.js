export const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();

  const isProduction = process.env.NODE_ENV === 'production';

  const options = {
    expires: new Date(Date.now() + ((parseInt(process.env.COOKIE_EXPIRE) || 7) * 24 * 60 * 60 * 1000)),
    httpOnly: true,
    secure: isProduction, // ❗ only true in production with HTTPS
    sameSite: isProduction ? 'None' : 'Lax', // ❗ 'None' for cross-origin in prod
    path: '/', // ✅ required to make cookie accessible throughout the app
  };

  // For local debug
  if (!isProduction) {
    console.log('✅ JWT cookie sent with token:', token);
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
};

export default sendToken;
