const jwt = require("jsonwebtoken");
const secret = "fahim$$1122";

function generateTokenForUser(user) {
  const payload = {
    _id: user._id,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
  };

  const token = jwt.sign(payload, secret);
  return token;
}

function checkTokenIsValid(token) {
  const payload = jwt.verify(token, secret);
  return payload;
}

module.exports = { generateTokenForUser, checkTokenIsValid };
