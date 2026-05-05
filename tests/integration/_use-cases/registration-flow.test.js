import activation from "models/activation";
import orchestrator from "tests/orchestrator";
import webserver from "infra/webserver";
import user from "models/user";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmails();
});

describe("Use case: Registration Flow (all successful)", () => {
  let createUserResponseBody;
  let activationTokenId;
  let activatedUser;
  let createSessionResponseBody;

  test("Create user account", async () => {
    const createUserResponse = await fetch(`${webserver.origin}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "registrationflow",
        email: "registration.flow@example.com",
        password: "registrationflow",
      }),
    });

    expect(createUserResponse.status).toBe(201);

    createUserResponseBody = await createUserResponse.json();

    expect(createUserResponseBody).toEqual({
      id: createUserResponseBody.id,
      username: "registrationflow",
      features: ["read:activation_token"],
      created_at: createUserResponseBody.created_at,
      updated_at: createUserResponseBody.updated_at,
    });
  });

  test("Receive activation email", async () => {
    const lastEmail = await orchestrator.getLastEmail();

    expect(lastEmail.sender).toBe("<noreply@localhost>");
    expect(lastEmail.recipients[0]).toBe("<registration.flow@example.com>");
    expect(lastEmail.subject).toBe("Activate your account");

    activationTokenId = orchestrator.extractUUID(lastEmail.text);

    expect(lastEmail.text).toContain(
      `${webserver.origin}/register/activation/${activationTokenId}`,
    );

    const activationTokenObject =
      await activation.findOneValidById(activationTokenId);

    expect(activationTokenObject.user_id).toBe(createUserResponseBody.id);
    expect(activationTokenObject.used_at).toBe(null);
  });

  test("Activate account", async () => {
    const activationResponse = await fetch(
      `${webserver.origin}/api/activations/${activationTokenId}`,
      {
        method: "PATCH",
      },
    );

    expect(activationResponse.status).toBe(200);

    const activationResponseBody = await activationResponse.json();

    expect(Date.parse(activationResponseBody.used_at)).not.toBeNaN();

    activatedUser = await user.findOneByUsername("registrationflow");

    expect(activatedUser.features).toEqual([
      "create:session",
      "read:session",
      "update:user",
      "create:post",
      "read:post:self",
    ]);
  });

  test("Login with email", async () => {
    const createSessionResponse = await fetch(
      `${webserver.origin}/api/sessions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailOrUsername: "registration.flow@example.com",
          password: "registrationflow",
        }),
      },
    );

    expect(createSessionResponse.status).toBe(201);

    createSessionResponseBody = await createSessionResponse.json();

    expect(createSessionResponseBody.user_id).toBe(createUserResponseBody.id);
  });

  test("Activate account again", async () => {
    const reactivationResponse = await fetch(
      `${webserver.origin}/api/activations/${activationTokenId}`,
      {
        method: "PATCH",
        headers: {
          Cookie: `session_id=${createSessionResponseBody.token}`,
        },
      },
    );

    expect(reactivationResponse.status).toBe(403);

    const reactivationResponseBody = await reactivationResponse.json();

    expect(reactivationResponseBody).toEqual({
      name: "ForbiddenError",
      message: "You do not have permission to perform this action.",
      action: 'Check if your user has the "read:activation_token" feature.',
      status_code: 403,
    });
  });

  test("Get user information", async () => {
    const userInformationResponse = await fetch(
      `${webserver.origin}/api/user`,
      {
        method: "GET",
        headers: {
          Cookie: `session_id=${createSessionResponseBody.token}`,
        },
      },
    );

    expect(userInformationResponse.status).toBe(200);

    const userInformationResponseBody = await userInformationResponse.json();

    expect(userInformationResponseBody).toEqual({
      id: createUserResponseBody.id,
      username: "registrationflow",
      email: "registration.flow@example.com",
      features: [
        "create:session",
        "read:session",
        "update:user",
        "create:post",
        "read:post:self",
      ],
      created_at: createUserResponseBody.created_at,
      updated_at: activatedUser.updated_at.toISOString(),
    });
  });
});
