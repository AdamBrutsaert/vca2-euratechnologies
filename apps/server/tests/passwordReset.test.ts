import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { Auth } from "../src/auth.ts";
import type { Email } from "../src/email.ts";

// A forgotten password is reset through Better Auth's routes (ADR 0005); the
// app decides what the email says, who sends it, and where its link lands.

const origin = "http://curio.test";

test("a reset emails a link only when the email has an Account, and answers the same either way", async () => {
  const sent: Array<Email> = [];
  const auth = await Effect.runPromise(
    Effect.provide(
      Effect.gen(function* () {
        return yield* Auth;
      }),
      Auth.layerMemory({
        secret: "a-test-secret-that-is-long-enough-1234",
        baseURL: origin,
        sendEmail: async (email) => {
          sent.push(email);
        },
      }),
    ),
  );
  const post = (path: string, body: unknown) =>
    auth.handler(
      new Request(`${origin}/api/auth${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify(body),
      }),
    );

  await post("/sign-up/email", { email: "ada@example.com", password: "old-password", name: "Ada" });
  const redirectTo = `${origin}/?reset-password`;
  const known = await post("/request-password-reset", { email: "ada@example.com", redirectTo });
  const unknown = await post("/request-password-reset", {
    email: "nobody@example.com",
    redirectTo,
  });

  expect(known.status).toBe(200);
  expect(unknown.status).toBe(200);
  expect(await known.text()).toBe(await unknown.text());
  expect(sent.map((email) => email.to)).toEqual(["ada@example.com"]);
  const link = sent[0]!.text.match(/https?:\/\/\S+/)?.[0];
  expect(link).toMatch(new RegExp(`^${origin}/api/auth/reset-password/\\w+\\?callbackURL=`));
});
