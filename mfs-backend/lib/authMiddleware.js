import jwt from "jsonwebtoken";
import db from "../models/index.js";

const JWT_SECRET = process.env.JWT_SECRET;
const User = db.user;

export const authenticateJWT = (req, res, next) => {
  const accessToken = req.headers.authorization?.replace('Bearer ', '');
  if (!accessToken) {
    return res.status(401).json({ message: "Access token required" });
  }
  try {
    const decoded = jwt.verify(accessToken, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired access token" });
  }
};

export const requireVerifiedUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user || !user.isVerified) {
      return res.status(403).json({ message: "Email verification required" });
    }
    next();
  } catch (err) {
    return res.status(500).json({ message: "Authentication error" });
  }
}; 