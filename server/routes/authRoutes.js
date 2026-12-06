import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";

const router = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing JWT_SECRET environment variable");
  }
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    secret,
    { expiresIn: "7d" }
  );
}

function getFrontendUrl() {
  const raw =
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173";
  return raw.trim().replace(/\/+$/, "");
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { fullName, name, email, password, role } = req.body;
    const displayName = (fullName || name || "").trim();
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!displayName || !cleanEmail || !password) {
      return res
        .status(400)
        .json({ message: "Full name, email, and password are required." });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName: displayName,
      email: cleanEmail,
      password: hashedPassword,
      role: role || "Member",
    });

    const token = signToken(user);

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const cleanEmail = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!cleanEmail || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !user.password) {
      return res
        .status(401)
        .json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Invalid email or password." });
    }

    const token = signToken(user);

    return res.status(200).json({
      message: "Signed in successfully.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res, next) => {
  try {
    const cleanEmail = (req.body.email || "").trim().toLowerCase();
    if (!cleanEmail) {
      return res
        .status(400)
        .json({ message: "Please provide a valid email address." });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = Date.now() + 1000 * 60 * 30; // dakika 30
      await user.save();

      // Unaweza kutuma link ya `${getFrontendUrl()}/reset-password?token=${resetToken}` kupitia email service yako
    }

    return res.status(200).json({
      message:
        "If an account exists for that email, password reset instructions have been sent.",
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/google -> Inaelekeza mtumiaji Google OAuth
router.get("/google", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri =
    process.env.GOOGLE_CALLBACK_URL ||
    "https://zenflow-api-rnuv.onrender.com/api/auth/google/callback";

  if (!clientId) {
    return res
      .status(500)
      .json({ message: "Missing GOOGLE_CLIENT_ID on server." });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });

  return res.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
});

// GET /api/auth/google/callback -> Inapokea code kutoka Google na kumrudisha kwenye Vercel
router.get("/google/callback", async (req, res, next) => {
  try {
    const { code } = req.query;
    const frontendUrl = getFrontendUrl();

    if (!code) {
      return res.redirect(`${frontendUrl}/login?error=missing_google_code`);
    }

    const redirectUri =
      process.env.GOOGLE_CALLBACK_URL ||
      "https://zenflow-api-rnuv.onrender.com/api/auth/google/callback";

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect(`${frontendUrl}/login?error=google_token_failed`);
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    const profile = await profileRes.json();

    const cleanEmail = (profile.email || "").trim().toLowerCase();
    if (!cleanEmail) {
      return res.redirect(`${frontendUrl}/login?error=google_email_missing`);
    }

    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      const randomPassword = crypto.randomBytes(24).toString("hex");
      user = await User.create({
        fullName: profile.name || cleanEmail.split("@")[0],
        email: cleanEmail,
        password: await bcrypt.hash(randomPassword, 10),
        role: "Member",
      });
    }

    const appToken = signToken(user);
    return res.redirect(
      `${frontendUrl}/auth/callback?token=${encodeURIComponent(appToken)}`
    );
  } catch (err) {
    next(err);
  }
});

export default router;