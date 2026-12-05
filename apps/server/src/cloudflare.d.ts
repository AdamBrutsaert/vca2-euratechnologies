// The Worker's bindings, as declared in wrangler.jsonc, and its secrets
// (uploaded by the deploy workflow; see scripts/setup-deploy.sh).
declare module "cloudflare:workers" {
  export const env: {
    readonly HYPERDRIVE: { readonly connectionString: string };
    /** Signs Better Auth's session cookies. */
    readonly BETTER_AUTH_SECRET: string;
    /** Sends password reset emails through Resend; without it they are only logged. */
    readonly RESEND_API_KEY?: string;
    /** The emails' sender, e.g. "Curio <lolo@curio.example>", on a domain verified at Resend. */
    readonly EMAIL_FROM?: string;
    /** Google's OAuth client; Google sign-in is off without them. */
    readonly GOOGLE_CLIENT_ID?: string;
    readonly GOOGLE_CLIENT_SECRET?: string;
  };
}
