import { createRouter } from "next-connect";
import controller from "infra/controller";
import post from "models/post";

export default createRouter()
  .use(controller.injectAnonymousOrAuthenticatedUser)
  .get(controller.canRequest("read:post:self"), getHandler)
  .post(controller.canRequest("create:post"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const userId = request.context.user.id;
  const posts = await post.findAllByUserId(userId);
  return response.status(200).json(posts);
}

async function postHandler(request, response) {
  const userId = request.context.user.id;
  const { title, content } = request.body;
  const newPost = await post.create(userId, { title, content });
  return response.status(201).json(newPost);
}
