import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
});

describe("PUT /api/migrations", () => {
  describe("Anonymous user", () => {
    test("Retrieving pending migrations", async () => {
      const response = await fetch(`${webserver.origin}/api/migrations`, {
        method: "PUT",
      });
      expect(response.status).toBe(405);

      const respondeBody = await response.json();

      expect(respondeBody).toEqual({
        name: "MethodNotAllowedError",
        message: "Method not allowed for this endpoint.",
        action: "Check if the HTTP method is valid for this endpoint.",
        status_code: 405,
      });
    });
  });
});
