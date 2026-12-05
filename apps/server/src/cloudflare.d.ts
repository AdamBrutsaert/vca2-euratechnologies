// The Worker's bindings, as declared in wrangler.jsonc.
declare module "cloudflare:workers" {
  export const env: {
    readonly HYPERDRIVE: { readonly connectionString: string };
  };
}
