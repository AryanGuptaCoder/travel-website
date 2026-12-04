import jwt from "jsonwebtoken";
import User from "../models/User.js";
export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
      return res.status(401).json({ message: "Please sign in to continue" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user)
      return res.status(401).json({ message: "Account not found" });
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}
export function allow(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res
        .status(403)
        .json({
          message: "You do not have permission to access this resource",
        });
    next();
  };
}
