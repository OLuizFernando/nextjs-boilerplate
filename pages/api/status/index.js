import { createRouter } from "next-connect";
import postgres from "infra/postgres";
import controller from "infra/controller";
import authorization from "models/authorization";

export default createRouter()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(getHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userTryingToGet = request.context.user;

  const updatedAt = new Date().toISOString();

  const postgresVersion = await postgres.query("SHOW server_version;");

  const postgresName = process.env.POSTGRES_DB;
  const openedPostgresConnections = await postgres.query({
    text: "SELECT COUNT(*) AS opened_connections FROM pg_stat_activity WHERE datname = $1;",
    values: [postgresName],
  });

  const maxPostgresConnections = await postgres.query("SHOW max_connections;");

  const statusObject = {
    updated_at: updatedAt,
    dependencies: {
      postgres: {
        max_connections: parseInt(
          maxPostgresConnections.rows[0].max_connections,
        ),
        opened_connections: parseInt(
          openedPostgresConnections.rows[0].opened_connections,
        ),
        version: postgresVersion.rows[0].server_version,
      },
    },
  };

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:status",
    statusObject,
  );

  return response.status(200).json(secureOutputValues);
}
