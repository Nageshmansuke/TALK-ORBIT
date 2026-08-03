import jwt from "jsonwebtoken";
import config from "../config/index.js";

export const cookieOptions = (maxAge) => ({
  maxAge,
  httpOnly: true,
  secure: config.isProd,
  sameSite: config.isProd ? "None" : "Lax",
  path: "/",
});

export const createAccessToken = (email, userId) =>
  jwt.sign({ email, userId, type: "access" }, config.jwtKey, {
    expiresIn: config.accessTokenTtl,
  });

export const createRefreshToken = (email, userId) =>
  jwt.sign({ email, userId, type: "refresh" }, config.jwtRefreshKey, {
    expiresIn: config.refreshTokenTtl,
  });

export const setAuthCookies = (res, email, userId) => {
  res.cookie("jwt", createAccessToken(email, userId), cookieOptions(config.accessTokenMaxAge));
  res.cookie(
    "refreshToken",
    createRefreshToken(email, userId),
    cookieOptions(config.refreshTokenMaxAge)
  );
};

export const clearAuthCookies = (res) => {
  res.cookie("jwt", "", { ...cookieOptions(1), maxAge: 1 });
  res.cookie("refreshToken", "", { ...cookieOptions(1), maxAge: 1 });
};

export const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : user;
  return {
    id: obj._id?.toString?.() || obj.id,
    email: obj.email,
    username: obj.username,
    firstName: obj.firstName,
    lastName: obj.lastName,
    image: obj.image,
    bio: obj.bio,
    statusMessage: obj.statusMessage,
    profileSetup: obj.profileSetup,
    color: obj.color,
    role: obj.role,
    isOnline: obj.isOnline,
    lastSeen: obj.lastSeen,
    language: obj.language,
    settings: obj.settings,
    privacy: obj.privacy,
    friends: obj.friends,
    blockedUsers: obj.blockedUsers,
  };
};
