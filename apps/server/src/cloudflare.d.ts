// The Worker's bindings, as declared in wrangler.jsonc, and its secrets
// (uploaded by the deploy workflow; see scripts/setup-deploy.sh).
declare module "cloudflare:workers" {
  export const env: {
    readonly HYPERDRIVE: { readonly connectionString: string };
    /** Signs Better Auth's session cookies. */
    readonly BETTER_AUTH_SECRET: string;
  };
}
