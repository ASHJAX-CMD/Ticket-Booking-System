const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("./helpers/testApp");
const User = require("../models/User");

const validUser = { name: "Ashish", email: "ashish@example.com", password: "Passw0rd!" };

const register = (body = validUser) => request(app).post("/api/auth/register").send(body);
const login = (body) => request(app).post("/api/auth/login").send(body);

describe("POST /api/auth/register", () => {
  test("creates a user and returns 201 with a token", async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: "Ashish", email: "ashish@example.com", role: "user" });
  });

  test("never returns the password in the response", async () => {
    const res = await register();
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  test("stores a bcrypt hash, not the plain password", async () => {
    await register();
    const saved = await User.findOne({ email: validUser.email }).select("+password");
    expect(saved.password).not.toBe(validUser.password);
    expect(saved.password).toMatch(/^\$2[aby]\$/);
  });

  test("token payload contains the user id and role", async () => {
    const res = await register();
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.id).toBe(res.body.user.id);
    expect(payload.role).toBe("user");
  });

  test("ignores a role sent in the body (no self-promotion to admin)", async () => {
    const res = await register({ ...validUser, role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("user");
  });

  test("rejects a duplicate email with 409", async () => {
    await register();
    const res = await register();
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already/i);
  });

  test("treats emails case-insensitively when checking duplicates", async () => {
    await register();
    const res = await register({ ...validUser, email: "ASHISH@example.com" });
    expect(res.status).toBe(409);
  });

  test.each(["name", "email", "password"])("rejects a missing %s with 400", async (field) => {
    const body = { ...validUser };
    delete body[field];
    const res = await register(body);
    expect(res.status).toBe(400);
  });

  test("rejects an invalid email format with 400", async () => {
    const res = await register({ ...validUser, email: "not-an-email" });
    expect(res.status).toBe(400);
  });

  test("rejects a too-short password with 400", async () => {
    const res = await register({ ...validUser, password: "123" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await register();
  });

  test("returns 200 and a token for correct credentials", async () => {
    const res = await login({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(validUser.email);
  });

  test("token payload contains the user id and role", async () => {
    const res = await login({ email: validUser.email, password: validUser.password });
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.id).toBe(res.body.user.id);
    expect(payload.role).toBe("user");
  });

  test("never returns the password in the response", async () => {
    const res = await login({ email: validUser.email, password: validUser.password });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  test("is case-insensitive on email", async () => {
    const res = await login({ email: "ASHISH@Example.com", password: validUser.password });
    expect(res.status).toBe(200);
  });

  test("rejects a wrong password with 401", async () => {
    const res = await login({ email: validUser.email, password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  test("rejects an unknown email with 401", async () => {
    const res = await login({ email: "nobody@example.com", password: validUser.password });
    expect(res.status).toBe(401);
  });

  test("uses the SAME error message for wrong password and unknown email", async () => {
    const wrongPw = await login({ email: validUser.email, password: "wrong-password" });
    const noUser = await login({ email: "nobody@example.com", password: validUser.password });
    expect(wrongPw.body.error).toBe(noUser.body.error);
  });

  test.each(["email", "password"])("rejects a missing %s with 400", async (field) => {
    const body = { email: validUser.email, password: validUser.password };
    delete body[field];
    const res = await login(body);
    expect(res.status).toBe(400);
  });
});