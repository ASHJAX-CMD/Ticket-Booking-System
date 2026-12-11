
const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");
const jwt = require("jsonwebtoken");

const { protect } = require("../middleware/security");

const app = express();

app.use(express.json());
app.use(cookieParser());

// Temporary protected route for testing the middleware
app.get("/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// Error handler
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    error: err.message,
  });
});

const SECRET = process.env.JWT_SECRET;

const createToken = (payload = {}, secret = SECRET, options = {}) => {
  return jwt.sign(
    {
      id: "user123",
      role: "user",
      ...payload,
    },
    secret,
    options
  );
};

const accessProtectedRoute = (token) => {
  const req = request(app).get("/protected");

  if (token) {
    req.set("Cookie", `token=${token}`);
  }

  return req;
};

describe("JWT Protect Middleware", () => {
  test("rejects request when token is missing", async () => {
    const res = await accessProtectedRoute();

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication required/i);
  });

  test("rejects an invalid token", async () => {
    const res = await accessProtectedRoute("invalid-token");

    expect(res.status).toBe(401);
  });

  test("rejects an expired token", async () => {
    const token = createToken({}, SECRET, { expiresIn: "-1s" });

    const res = await accessProtectedRoute(token);

    expect(res.status).toBe(401);
  });

  test("rejects a token signed with the wrong secret", async () => {
    const token = createToken({}, "wrong-secret");

    const res = await accessProtectedRoute(token);

    expect(res.status).toBe(401);
  });

  test("allows a request with a valid token", async () => {
    const token = createToken();

    const res = await accessProtectedRoute(token);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("attaches verified user information to req.user", async () => {
    const token = createToken({
      id: "ashish123",
      role: "user",
    });

    const res = await accessProtectedRoute(token);

    expect(res.body.user).toMatchObject({
      id: "ashish123",
      role: "user",
    });
  });

  test("preserves admin role from a valid signed token", async () => {
    const token = createToken({
      id: "admin123",
      role: "admin",
    });

    const res = await accessProtectedRoute(token);

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("admin");
  });
});
