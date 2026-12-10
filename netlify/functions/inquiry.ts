// Receives the /contact-us form and files it as a submission on the client's Wix form, so
// inquiries land in the Wix Forms dashboard alongside the ones from the old site.
// Env vars (set in Netlify, never in the repo): WIX_API_KEY, WIX_SITE_ID, WIX_FORM_ID.
// Docs: https://dev.wix.com/docs/rest/crm/forms/form-submissions/create-submission

// Global provided by the Netlify Functions runtime.
declare const Netlify: { env: { get(name: string): string | undefined } };

const WIX_SUBMISSIONS_URL =
  "https://www.wixapis.com/form-submission-service/v4/submissions";

// Form field name on our site → the Wix form field's key ("target").
const FIELDS = [
  { name: "first-name", key: "form_field_b0fb", required: true, max: 100 },
  { name: "last-name", key: "form_field_1e9e", required: true, max: 100 },
  { name: "email", key: "form_field_cf41", required: true, max: 254 },
  { name: "phone", key: "form_field_5dcf", required: false, max: 40 },
  {
    name: "organization",
    key: "organization_name",
    required: true,
    max: 200,
  },
  {
    name: "organization-address",
    key: "organization_address",
    required: false,
    max: 300,
  },
  {
    name: "training-interest",
    key: "form_field_0730",
    required: false,
    max: 5000,
  },
] as const;

const HONEYPOT = "website";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Outcome = { ok: true } | { ok: false; status: number; message: string };

const TRY_AGAIN =
  "Something went wrong sending your inquiry. Please try again in a moment.";

export const config = { path: "/api/inquiry" };

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "POST" },
    });
  }

  const outcome = await handle(request);

  // The page's script asks for JSON so it can show errors inline; without JS the
  // browser posts the form normally and follows a redirect.
  if (request.headers.get("accept")?.includes("application/json")) {
    return outcome.ok
      ? Response.json({ ok: true })
      : Response.json(
          { ok: false, message: outcome.message },
          { status: outcome.status }
        );
  }
  const location = outcome.ok ? "/contact-us/thanks/" : "/contact-us/error/";
  return new Response(null, { status: 303, headers: { Location: location } });
};

async function handle(request: Request): Promise<Outcome> {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { ok: false, status: 400, message: "Invalid form submission." };
  }

  // Bots fill the hidden field; pretend it worked so they don't retry.
  if (text(form, HONEYPOT)) return { ok: true };

  const submissions: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = text(form, field.name);
    if (!value) {
      if (field.required)
        return invalid("Please fill in every required field.");
      continue;
    }
    if (value.length > field.max) {
      return invalid("One of the fields is too long.");
    }
    submissions[field.key] = value;
  }
  if (!EMAIL.test(submissions.form_field_cf41 ?? "")) {
    return invalid("Please enter a valid email address.");
  }
  const phone = submissions.form_field_5dcf;
  if (phone) {
    const formatted = formatPhone(phone);
    if (!formatted) return invalid("Please enter a 10-digit phone number.");
    submissions.form_field_5dcf = formatted;
  }

  const apiKey = Netlify.env.get("WIX_API_KEY");
  const siteId = Netlify.env.get("WIX_SITE_ID");
  const formId = Netlify.env.get("WIX_FORM_ID");
  if (!apiKey || !siteId || !formId) {
    console.error(
      "inquiry: WIX_API_KEY, WIX_SITE_ID or WIX_FORM_ID is not set"
    );
    return { ok: false, status: 500, message: TRY_AGAIN };
  }

  try {
    const response = await fetch(WIX_SUBMISSIONS_URL, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "wix-site-id": siteId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ submission: { formId, submissions } }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      // Logged for Netlify's function logs; the visitor gets a generic message.
      console.error(
        `inquiry: Wix responded ${response.status}`,
        await response.text()
      );
      return { ok: false, status: 502, message: TRY_AGAIN };
    }
  } catch (error) {
    console.error("inquiry: request to Wix failed", error);
    return { ok: false, status: 502, message: TRY_AGAIN };
  }
  return { ok: true };
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** A US number as 555-555-5555, or null if it isn't 10 digits (an optional leading 1 is dropped). */
function formatPhone(value: string): string | null {
  if (/[^\d\s()+.-]/.test(value)) return null;
  const digits = value.replace(/\D/g, "").replace(/^1(\d{10})$/, "$1");
  if (digits.length !== 10) return null;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function invalid(message: string): Outcome {
  return { ok: false, status: 400, message };
}
