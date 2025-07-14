import jwt from "jsonwebtoken";
import db from "../models/index.js";

const JWT_SECRET = process.env.JWT_SECRET;
const User = db.user;

export const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid Authorization header" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const requireVerifiedUser = async (req, res, next) => {
  if (!req.user || !req.user.email) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const user = await User.findOne({ where: { email: req.user.email } });
    if (!user || !user.isVerified) {
      return res.status(403).json({ message: "Email not verified" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
}; 