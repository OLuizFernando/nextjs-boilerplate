import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/posts", () => {
  describe("Anonymous user", () => {
    test("Without session", async () => {
      const response = await fetch(`${webserver.origin}/api/posts`);

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "You do not have permission to perform this action.",
        action: 'Check if your user has the "read:post:self" feature.',
        status_code: 403,
      });
    });
  });

  describe("Default user", () => {
    test("With no posts", async () => {
      const createdUser = await orchestrator.createUser();
      const activatedUser = await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(activatedUser);

      const response = await fetch(`${webserver.origin}/api/posts`, {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(Array.isArray(responseBody)).toBe(true);
      expect(responseBody.length).toBe(0);
    });

    test("Seeing only own posts", async () => {
      const user1 = await orchestrator.createUser();
      const activatedUser1 = await orchestrator.activateUser(user1);
      const session1 = await orchestrator.createSession(activatedUser1);

      const user2 = await orchestrator.createUser();
      const activatedUser2 = await orchestrator.activateUser(user2);
      const session2 = await orchestrator.createSession(activatedUser2);

      // user1 creates a post
      await fetch(`${webserver.origin}/api/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session1.token}`,
        },
        body: JSON.stringify({ title: "User1 post", content: "By user 1" }),
      });

      // user2 creates a post
      await fetch(`${webserver.origin}/api/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session2.token}`,
        },
        body: JSON.stringify({ title: "User2 post", content: "By user 2" }),
      });

      // user1 retrieves posts — should only see their own
      const response = await fetch(`${webserver.origin}/api/posts`, {
        headers: { Cookie: `session_id=${session1.token}` },
      });

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.length).toBe(1);
      expect(responseBody[0].title).toBe("User1 post");
      expect(responseBody[0].user_id).toBe(activatedUser1.id);
    });
  });
});
