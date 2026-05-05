import postgres from "infra/postgres";
import { NotFoundError } from "infra/errors";

async function create(userId, { title, content }) {
  const results = await postgres.query({
    text: `
      INSERT INTO
        posts (title, content, user_id)
      VALUES
        ($1, $2, $3)
      RETURNING
        *
      ;`,
    values: [title, content ?? null, userId],
  });

  return results.rows[0];
}

async function findAllByUserId(userId) {
  const results = await postgres.query({
    text: `
      SELECT
        *
      FROM
        posts
      WHERE
        user_id = $1
      ORDER BY
        created_at DESC
      ;`,
    values: [userId],
  });

  return results.rows;
}

async function findOneById(postId) {
  const results = await postgres.query({
    text: `
      SELECT
        *
      FROM
        posts
      WHERE
        id = $1
      LIMIT
        1
      ;`,
    values: [postId],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "The provided post id was not found.",
      action: "Check if the id is correct.",
    });
  }

  return results.rows[0];
}

const post = {
  create,
  findAllByUserId,
  findOneById,
};

export default post;
