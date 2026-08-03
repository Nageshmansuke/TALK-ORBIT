import jwt from "jsonwebtoken";
import config from "../config/index.js";

export const verifyToken = (req, res, next) => {
  const token =
    req.cookies?.jwt ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : null);

  if (!token) {
    return res.status(401).json({ success: false, message: "You are not authenticated!" });
  }

  jwt.verify(token, config.jwtKey, (err, payload) => {
    if (err) {
      return res.status(403).json({ success: false, message: "Token is not valid!" });
    }
    if (payload.type && payload.type !== "access") {
      return res.status(403).json({ success: false, message: "Invalid token type!" });
    }
    req.userId = payload.userId;
    req.userEmail = payload.email;
    next();
  });
};

export const optionalAuth = (req, res, next) => {
  const token = req.cookies?.jwt;
  if (!token) return next();
  jwt.verify(token, config.jwtKey, (err, payload) => {
    if (!err && payload) {
      req.userId = payload.userId;
      req.userEmail = payload.email;
    }
    next();
  });
};

export const requireRole = (...roles) => (req, res, next) => {
  import("../model/UserModel.js").then(({ default: User }) => {
    User.findById(req.userId)
      .then((user) => {
        if (!user || !roles.includes(user.role)) {
          return res.status(403).json({ success: false, message: "Forbidden" });
        }
        req.user = user;
        next();
      })
      .catch(next);
  });
};
