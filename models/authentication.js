import user from "models/user";
import password from "models/password";
import { NotFoundError, UnauthorizedError } from "infra/errors";

async function getUser(emailOrUsername, providedPassword) {
  try {
    const storedUser = emailOrUsername.includes("@")
      ? await findUserByEmail(emailOrUsername)
      : await findUserByUsername(emailOrUsername);

    await validatePassword(providedPassword, storedUser.hash);

    return storedUser;
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof NotFoundError) {
      throw new UnauthorizedError({
        message: "Invalid credentials.",
        action: "Check if the submitted data is correct.",
      });
    }

    throw error;
  }

  async function findUserByEmail(providedEmail) {
    return await user.findOneByEmail(providedEmail);
  }

  async function findUserByUsername(providedUsername) {
    return await user.findOneByUsername(providedUsername);
  }

  async function validatePassword(providedPassword, hash) {
    const correctPasswordMatch = await password.compare(providedPassword, hash);

    if (!correctPasswordMatch) {
      throw new UnauthorizedError({
        message: "Invalid password.",
        action: "Check if this field is correct.",
      });
    }
  }
}

const authentication = {
  getUser,
};

export default authentication;
