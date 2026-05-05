import user from "models/user";
import password from "models/password";
import { NotFoundError, UnauthorizedError } from "infra/errors";

async function getUser(providedEmail, providedPassword) {
  try {
    const storedUser = await findUserByEmail(providedEmail);
    await validatePassword(providedPassword, storedUser.hash);

    return storedUser;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw new UnauthorizedError({
        message: "Invalid credentials.",
        action: "Check if the submitted data is correct.",
      });
    }

    throw error;
  }

  async function findUserByEmail(providedEmail) {
    let storedUser;

    try {
      storedUser = await user.findOneByEmail(providedEmail);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new UnauthorizedError({
          message: "Invalid email.",
          action: "Check if this field is correct.",
        });
      }

      throw error;
    }

    return storedUser;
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
