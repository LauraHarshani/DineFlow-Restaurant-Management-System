import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
import app from "../../src/app.js";
import prisma from "../../src/config/database.js";
import { env } from "../../src/config/env.js";

let server;
let baseUrl;

// Start Express server on an ephemeral port before running integration tests
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Close active connections, HTTP server, and Prisma pool so node --test exits cleanly
after(async () => {
  if (server) {
    if (typeof server.closeAllConnections === "function") {
      server.closeAllConnections();
    }
    await new Promise((resolve) => server.close(() => resolve()));
  }
  await prisma.$disconnect().catch(() => {});
});

test("health check returns 200", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
});

test("employees without token returns 401", async () => {
  const res = await fetch(`${baseUrl}/api/employees`);
  assert.equal(res.status, 401);
});

test("invalid register payload returns 422", async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "A", email: "bad", password: "123" }),
  });
  assert.equal(res.status, 422);
});

test("customer token on employees is blocked", async () => {
  const token = jwt.sign(
    { userId: 1, role: "CUSTOMER" },
    env.jwtSecret,
    { expiresIn: "15m" }
  );
  const res = await fetch(`${baseUrl}/api/employees`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.ok([401, 403].includes(res.status));
});