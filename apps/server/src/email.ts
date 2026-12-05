// Transactional email: today only the password reset link (ADR 0005). Sent
// through Resend's HTTP API when configured, else written to the log so a
// developer can follow the link without an email provider.

/** One email to one Learner. */
export interface Email {
  readonly to: string;
  readonly subject: string;
  /** Plain text; every link in it is on its own. */
  readonly text: string;
  readonly html: string;
}

export type SendEmail = (email: Email) => Promise<void>;

export interface EmailConfig {
  /** Resend API key; without it, emails are only logged. */
  readonly resendApiKey?: string | undefined;
  /** Sender, e.g. "Curio <lolo@curio.example>", on a domain verified at Resend. */
  readonly from?: string | undefined;
}

/** Resend's onboarding sender: only delivers to the Resend account's own address. */
const defaultFrom = "Curio <onboarding@resend.dev>";

/** Sends through Resend when it has an API key, else logs the email. */
export const emailSender = (config: EmailConfig): SendEmail =>
  config.resendApiKey ? sendWithResend(config.resendApiKey, config.from || defaultFrom) : logEmail;

const sendWithResend =
  (apiKey: string, from: string): SendEmail =>
  async (email) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, ...email }),
    });
    if (!response.ok) {
      throw new Error(`Resend refused the email (${response.status}): ${await response.text()}`);
    }
  };

const logEmail: SendEmail = async (email) => {
  console.warn(
    `No RESEND_API_KEY: this email to ${email.to} is not sent.\n${email.subject}\n\n${email.text}`,
  );
};

/** The email carrying a password reset link, in Lolo's voice. */
export const passwordResetEmail = (to: string, url: string): Email => ({
  to,
  subject: "Ton nouveau mot de passe Curio t’attend",
  text: [
    "Bonjour,",
    "",
    "Quelqu’un (toi, on espère !) a demandé à changer le mot de passe de ton compte Curio.",
    "Pour en choisir un nouveau, ouvre ce lien dans l’heure qui vient :",
    "",
    url,
    "",
    "Pas toi ? Ignore ce message : ton mot de passe actuel reste valable.",
    "",
    "Lolo, qui a déjà oublié trois fois le sien",
  ].join("\n"),
  html: `<p>Bonjour,</p>
<p>Quelqu’un (toi, on espère&#8239;!) a demandé à changer le mot de passe de ton compte Curio.</p>
<p><a href="${escapeHtml(url)}">Choisir un nouveau mot de passe</a></p>
<p>Le lien marche pendant une heure. Pas toi&#8239;? Ignore ce message : ton mot de passe actuel reste valable.</p>
<p>Lolo, qui a déjà oublié trois fois le sien</p>`,
});

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
