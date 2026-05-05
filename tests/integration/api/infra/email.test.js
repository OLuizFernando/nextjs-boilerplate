import email from "infra/email";
import orchestrator from "tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.deleteAllEmails();
});

describe("email", () => {
  test("send()", async () => {
    await email.send({
      from: "Test App <noreply@example.com>",
      to: "user@example.com",
      subject: "Subject Test",
      text: "Body test.",
    });
    await email.send({
      from: "Test App <noreply@example.com>",
      to: "user@example.com",
      subject: "Last Email",
      text: "Last email sent.",
    });

    const lastEmail = await orchestrator.getLastEmail();

    expect(lastEmail.sender).toBe("<noreply@example.com>");
    expect(lastEmail.recipients[0]).toBe("<user@example.com>");
    expect(lastEmail.subject).toBe("Last Email");
    expect(lastEmail.text).toBe("Last email sent.\n");
  });
});
