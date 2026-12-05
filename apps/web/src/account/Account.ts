import { Command, Component, UiSchema } from "@effect/ui";
import { Html, HtmlCommand } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { Icon } from "../components/Icon.ts";
import { Lolo } from "../components/Lolo.ts";
import { forgetLearnerId } from "../learner.ts";

// Accounts are Better Auth's (ADR 0005): its routes under /api/auth set a
// same-origin session cookie, which every later API request carries. After
// signing in, up or out the page reloads, so everything is read again as the
// new Learner.

/** Who the app plays as, as far as the web app knows. */
export const AccountState = Schema.TaggedUnion({
  Loading: {},
  SignedOut: {},
  SignedIn: { name: Schema.String, email: Schema.String },
});
export type AccountState = typeof AccountState.Type;

const SessionResponse = Schema.NullOr(
  Schema.Struct({ user: Schema.Struct({ name: Schema.String, email: Schema.String }) }),
);

/** The signed-in Account, or SignedOut when there is none or it can't be read. */
export const loadAccount: Effect.Effect<AccountState> = Effect.tryPromise(async () => {
  const response = await fetch("/api/auth/get-session", { credentials: "same-origin" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<unknown>;
}).pipe(
  Effect.flatMap(Schema.decodeUnknownEffect(SessionResponse)),
  Effect.map((session): AccountState =>
    session === null
      ? AccountState.cases.SignedOut.make({})
      : AccountState.cases.SignedIn.make({ name: session.user.name, email: session.user.email }),
  ),
  Effect.orElseSucceed(() => AccountState.cases.SignedOut.make({})),
);

/** What the Learner reads when Better Auth refuses, by its error code. */
const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E‑mail ou mot de passe incorrect.",
  INVALID_EMAIL: "Cette adresse e‑mail n’a pas l’air valide.",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet e‑mail. Connecte‑toi plutôt !",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Un compte existe déjà avec cet e‑mail. Connecte‑toi plutôt !",
  PASSWORD_TOO_SHORT: "Le mot de passe doit faire au moins 8 caractères.",
  PASSWORD_TOO_LONG: "Ce mot de passe est trop long.",
  PROVIDER_NOT_FOUND:
    "La connexion avec Google n’est pas encore branchée ici. Passe par ton e‑mail !",
};
const fallbackMessage = "Ça n’a pas marché. Réessaie dans un instant.";

/** Posts to a Better Auth route; fails with the message to show. */
const post = (path: string, body: object) =>
  Effect.tryPromise({
    try: () =>
      fetch(`/api/auth/${path}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    catch: () => fallbackMessage,
  }).pipe(
    Effect.flatMap((response) =>
      response.ok
        ? Effect.void
        : Effect.flatMap(
            Effect.promise(() =>
              response.json().then(
                (error: { code?: string }) => error.code ?? "",
                () => "",
              ),
            ),
            (code) => Effect.fail(messages[code] ?? fallbackMessage),
          ),
    ),
  );

/**
 * Leaves for Google's consent page; Better Auth brings the Learner back to the
 * app signed in, and the server then takes over or merges the device's
 * progress as for e‑mail sign-in.
 */
const signInWithGoogle = Effect.tryPromise({
  try: () =>
    fetch("/api/auth/sign-in/social", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: "/", errorCallbackURL: "/" }),
    }).then((response) => response.json() as Promise<{ url?: string; code?: string }>),
  catch: () => fallbackMessage,
}).pipe(
  Effect.flatMap(({ url, code }) =>
    url === undefined
      ? Effect.fail(messages[code ?? ""] ?? fallbackMessage)
      : Effect.sync(() => location.assign(url)),
  ),
);

/** Starts the app over, as whoever the cookies now say. */
const reload = Effect.sync(() => location.reload());

const Mode = Schema.Literals(["signIn", "signUp"]);

export const AccountProps = Schema.Struct({ account: AccountState });

export const AccountModel = Schema.Struct({
  mode: Mode,
  submitting: Schema.Boolean,
  /** Why the last attempt failed, shown under the form. */
  error: Schema.NullOr(Schema.String),
});

export const AccountMessage = UiSchema.TaggedEnum({
  ClickedMode: { mode: Mode },
  SubmittedSignIn: { email: Schema.String, password: Schema.String },
  SubmittedSignUp: { name: Schema.String, email: Schema.String, password: Schema.String },
  ClickedGoogle: {},
  ClickedSignOut: {},
  Failed: { message: Schema.String },
  ClickedBack: {},
});

export const AccountEvents = UiSchema.TaggedEnum({
  RequestedBack: {},
});

export class SignIn extends Command.Service<SignIn>()("account/SignIn", {
  args: { email: Schema.String, password: Schema.String },
  success: AccountMessage,
}) {
  static readonly layer = this.toLayer(({ email, password }) =>
    post("sign-in/email", { email, password }).pipe(
      Effect.andThen(reload),
      Effect.as(AccountMessage.Failed({ message: "" })),
      Effect.catch((message) => Effect.succeed(AccountMessage.Failed({ message }))),
    ),
  );
}

/** Signing up keeps the device's progress: the server hands it to the new Account. */
export class SignUp extends Command.Service<SignUp>()("account/SignUp", {
  args: { name: Schema.String, email: Schema.String, password: Schema.String },
  success: AccountMessage,
}) {
  static readonly layer = this.toLayer(({ name, email, password }) =>
    post("sign-up/email", { name, email, password }).pipe(
      Effect.andThen(reload),
      Effect.as(AccountMessage.Failed({ message: "" })),
      Effect.catch((message) => Effect.succeed(AccountMessage.Failed({ message }))),
    ),
  );
}

export class GoogleSignIn extends Command.Service<GoogleSignIn>()("account/GoogleSignIn", {
  args: {},
  success: AccountMessage,
}) {
  static readonly layer = this.toLayer(() =>
    signInWithGoogle.pipe(
      Effect.as(AccountMessage.Failed({ message: "" })),
      Effect.catch((message) => Effect.succeed(AccountMessage.Failed({ message }))),
    ),
  );
}

/**
 * The device's Learner ID now belongs to the Account, so signing out starts
 * the device over with a new one.
 */
export class SignOut extends Command.Service<SignOut>()("account/SignOut", {
  args: {},
  success: AccountMessage,
}) {
  static readonly layer = this.toLayer(() =>
    post("sign-out", {}).pipe(
      Effect.andThen(Effect.sync(forgetLearnerId)),
      Effect.andThen(reload),
      Effect.as(AccountMessage.Failed({ message: "" })),
      Effect.catch((message) => Effect.succeed(AccountMessage.Failed({ message }))),
    ),
  );
}

const AccountTitle = Html.ref("Account.title", "h1");
const focusTitle = HtmlCommand.focus(AccountTitle, () => Component.noop);

const field = <M>(
  h: Html.H<M>,
  options: { name: string; label: string; type: string; autocomplete: string; hint?: string },
) =>
  h.div.class("account-field").children(
    h.label.class("account-label").attr("for", `account-${options.name}`).children(options.label),
    h.input.class("account-input").attrs({
      id: `account-${options.name}`,
      name: options.name,
      type: options.type,
      autocomplete: options.autocomplete,
      required: "",
      "aria-describedby": options.hint === undefined ? undefined : `account-${options.name}-hint`,
    }),
    options.hint !== undefined &&
      h.p.class("account-hint").attr("id", `account-${options.name}-hint`).children(options.hint),
  );

/** The Account screen: sign in or sign up when signed out, sign out when signed in. */
export const AccountNoDeps = Html.component({
  name: "Account",
  props: AccountProps,
  model: AccountModel,
  message: AccountMessage,
  events: AccountEvents,
}).make({
  init: ($) => $.set({ mode: "signIn" as const, submitting: false, error: null }).run(focusTitle),
  update: {
    ClickedMode: ($, { mode }) => $.evolve({ mode: () => mode, error: () => null }).run(focusTitle),
    SubmittedSignIn: ($, { email, password }) =>
      $.evolve({ submitting: () => true, error: () => null }).run(SignIn.make({ email, password })),
    SubmittedSignUp: ($, { name, email, password }) =>
      $.evolve({ submitting: () => true, error: () => null }).run(
        SignUp.make({ name, email, password }),
      ),
    ClickedGoogle: ($) =>
      $.model.submitting
        ? $.model
        : $.evolve({ submitting: () => true, error: () => null }).run(GoogleSignIn.make({})),
    ClickedSignOut: ($) =>
      $.model.submitting ? $.model : $.evolve({ submitting: () => true }).run(SignOut.make({})),
    // An empty message means it worked and the page is reloading.
    Failed: ($, { message }) =>
      message === "" ? $.model : $.evolve({ submitting: () => false, error: () => message }),
    ClickedBack: ($) => $.emit(AccountEvents.RequestedBack()),
  },
  view: (h, model) => {
    const { account } = h.props;
    const signingUp = model.mode === "signUp";
    return h.div.class("screen screen-page").children(
      h.div.class("page-body").children(
        h.div
          .class("page-toolbar")
          .children(
            h.button
              .class("back-link")
              .attr("type", "button")
              .on("click", AccountMessage.ClickedBack())
              .children(Icon(h, "arrow-left"), "Tous les cours"),
          ),
        account._tag === "SignedIn"
          ? h.div
              .class("page-intro")
              .children(
                Lolo(h, { expression: "happy" }),
                h.h1
                  .ref(AccountTitle)
                  .class("title")
                  .attr("tabindex", "-1")
                  .children(`Salut, ${account.name} !`),
                h.p
                  .class("lead")
                  .children(
                    `Tu es connecté avec ${account.email}. Ta progression te suit sur tous tes appareils.`,
                  ),
              )
          : h.div.class("page-intro").children(
              Lolo(h, { expression: signingUp ? "celebrating" : "happy" }),
              h.h1
                .ref(AccountTitle)
                .class("title")
                .attr("tabindex", "-1")
                .children(signingUp ? "Créer un compte" : "Se connecter"),
              h.p
                .class("lead")
                .children(
                  signingUp
                    ? "Ta progression sur cet appareil part avec toi. Lolo s’occupe des valises."
                    : "Retrouve ta progression sur n’importe quel appareil.",
                ),
            ),
        account._tag === "SignedOut" &&
          h.form
            .key(model.mode)
            .class("account-form")
            .on("submit", ({ fields }) => {
              if (model.submitting) return undefined;
              const email = fields["email"]?.trim() ?? "";
              const password = fields["password"] ?? "";
              if (!signingUp) return AccountMessage.SubmittedSignIn({ email, password });
              const name = fields["name"]?.trim() ?? "";
              return AccountMessage.SubmittedSignUp({ name, email, password });
            })
            .children(
              signingUp &&
                field(h, {
                  name: "name",
                  label: "Prénom ou pseudo",
                  type: "text",
                  autocomplete: "nickname",
                }),
              field(h, { name: "email", label: "E‑mail", type: "email", autocomplete: "email" }),
              field(h, {
                name: "password",
                label: "Mot de passe",
                type: "password",
                autocomplete: signingUp ? "new-password" : "current-password",
                ...(signingUp ? { hint: "Au moins 8 caractères." } : {}),
              }),
              h.p
                .class("account-error")
                .attrs({ role: "alert" })
                .children(model.error ?? ""),
              h.button
                .class("button button-primary")
                .attrs({
                  type: "submit",
                  "aria-disabled": model.submitting ? "true" : undefined,
                })
                .children(signingUp ? "Créer mon compte" : "Me connecter"),
            ),
        account._tag === "SignedOut" &&
          h.div.class("account-alternative").children(
            h.p.class("account-or").children("ou"),
            h.button
              .class("button button-secondary")
              .attrs({ type: "button", "aria-disabled": model.submitting ? "true" : undefined })
              .on("click", AccountMessage.ClickedGoogle())
              .children("Continuer avec Google"),
          ),
        account._tag === "SignedOut" &&
          h.p.class("account-switch").children(
            signingUp ? "Déjà un compte ? " : "Pas encore de compte ? ",
            h.button
              .class("link-button")
              .attr("type", "button")
              .on("click", AccountMessage.ClickedMode({ mode: signingUp ? "signIn" : "signUp" }))
              .children(signingUp ? "Se connecter" : "Créer un compte"),
          ),
      ),
      account._tag === "SignedIn" &&
        h.div.class("page-footer").children(
          model.error !== null &&
            h.p.class("account-error").attrs({ role: "alert" }).children(model.error),
          h.button
            .class("button button-secondary")
            .attrs({ type: "button", "aria-disabled": model.submitting ? "true" : undefined })
            .on("click", AccountMessage.ClickedSignOut())
            .children("Se déconnecter"),
        ),
    );
  },
});

export const Account = AccountNoDeps.pipe(
  Component.provide([SignIn.layer, SignUp.layer, GoogleSignIn.layer, SignOut.layer]),
);
