const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();
  res.cookie('token', token, {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: false,           // only true in production HTTPS
    sameSite: 'lax',         // 'lax' for local dev, 'none' with HTTPS
  });
  res.status(statusCode).json({
    success: true,
    user,
    token
  });
};
export default sendToken;
