/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";

jest.mock("@/lib/mongodb", () => ({ connectDB: jest.fn() }));
jest.mock("@/lib/auth", () => ({
  signToken: jest.fn(() => "fake-token"),
  AUTH_COOKIE_NAME: "expense_tracker_token",
}));

const mockFindOne = jest.fn();
const mockCreate = jest.fn();
jest.mock("@/models/User", () => ({
  __esModule: true,
  default: {
    findOne: (...args) => mockFindOne(...args),
    create: (...args) => mockCreate(...args),
  },
}));

import { POST } from "./route";

function makeRequest(body) {
  return new NextRequest("http://localhost/api/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    mockFindOne.mockReset();
    mockCreate.mockReset();
  });

  test("rejects a request missing required fields", async () => {
    const res = await POST(makeRequest({ email: "a@b.com" }));
    expect(res.status).toBe(400);
  });

  test("rejects an invalid email", async () => {
    const res = await POST(makeRequest({ name: "A", email: "not-an-email", password: "123456" }));
    expect(res.status).toBe(400);
  });

  test("rejects a short password", async () => {
    const res = await POST(makeRequest({ name: "A", email: "a@b.com", password: "123" }));
    expect(res.status).toBe(400);
  });

  test("rejects when the email is already registered", async () => {
    mockFindOne.mockResolvedValue({ _id: "existing" });
    const res = await POST(makeRequest({ name: "A", email: "a@b.com", password: "123456" }));
    expect(res.status).toBe(409);
  });

  test("creates a user and returns 201 on valid input", async () => {
    mockFindOne.mockResolvedValue(null);
    mockCreate.mockResolvedValue({ _id: "new-id", name: "A", email: "a@b.com" });

    const res = await POST(makeRequest({ name: "A", email: "a@b.com", password: "123456" }));
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.user.email).toBe("a@b.com");
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ name: "A", email: "a@b.com" })
    );
  });
});
