const { checkTokenIsValid } = require("../utils/authentication.js");

const checkAuthToken = (cookieName) => {
  return function (req, res, next) {
    const tokenCookieValue = req.cookies[cookieName];

    if (!tokenCookieValue) return next();

    try {
      const userPayload = checkTokenIsValid(tokenCookieValue);
      req.user = userPayload;
    } catch (error) {}

    next();
  };
};

module.exports = { checkAuthToken };
