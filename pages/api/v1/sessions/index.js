import { stringifySetCookie } from "cookie";
import { createRouter } from "next-connect";
import controllers from "@/infra/controller";
import authentication from "@/models/authentication";
import session from "@/models/session";

const router = createRouter();

router.post(postHandler);

export default router.handler(controllers.errorHandlers);

async function postHandler(request, response) {
  const userInputValues = request.body;

  const authenticatedUser = await authentication.getAuthenticatedUser(
    userInputValues.email,
    userInputValues.password,
  );

  const newSession = await session.create(authenticatedUser.id);

  const setCookie = stringifySetCookie({
    name: "session_id",
    value: newSession.token,
    path: "/",
    maxAge: session.EXPIRATION_IN_MILISECONDS / 1000,
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  });

  response.setHeader("Set-Cookie", setCookie);

  return response.status(201).json(newSession);
}
