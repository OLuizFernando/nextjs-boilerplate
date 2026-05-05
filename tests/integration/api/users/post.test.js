import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator";
import user from "models/user";
import password from "models/password";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/users", () => {
  describe("Anonymous user", () => {
    test("With unique and valid data", async () => {
      const response = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "luiz-fernando@example.com",
          password: "password",
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "luiz-fernando",
        features: ["read:activation_token"],
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const userInDatabase = await user.findOneByEmail(
        "luiz-fernando@example.com",
      );
      const correctPasswordMatch = await password.compare(
        "password",
        userInDatabase.hash,
      );

      const incorrectPasswordMatch = await password.compare(
        "incorrect-password",
        userInDatabase.hash,
      );

      expect(correctPasswordMatch).toBe(true);
      expect(incorrectPasswordMatch).toBe(false);
    });

    test("With duplicated email", async () => {
      const response1 = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "duplicated@example.com",
          password: "password",
        }),
      });

      expect(response1.status).toBe(201);

      const response2 = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "Duplicated@example.com",
          password: "password",
        }),
      });

      expect(response2.status).toBe(400);

      const responseBody = await response2.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "The provided email is already in use.",
        action: "Use a different email for this operation.",
        status_code: 400,
      });
    });

    test("With duplicate username from email prefix", async () => {
      const response1 = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "duplicated-prefix@example.com",
          password: "password",
        }),
      });

      expect(response1.status).toBe(201);

      const response1Body = await response1.json();

      expect(response1Body.username).toEqual("duplicated-prefix");

      const response2 = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "duplicated-prefix@other.com",
          password: "password",
        }),
      });

      expect(response2.status).toBe(201);

      const response2Body = await response2.json();

      expect(response2Body.username).toEqual("duplicated-prefix-1");
    });
  });

  describe("Default user", () => {
    test("With unique and valid data", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(`${webserver.origin}/api/users`, {
        method: "POST",
        headers: {
          Cookie: `session_id=${sessionObject.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "defaultuser@example.com",
          password: "password",
        }),
      });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "You do not have permission to perform this action.",
        action: 'Check if your user has the "create:user" feature.',
        status_code: 403,
      });
    });
  });
});
