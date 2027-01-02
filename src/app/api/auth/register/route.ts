import { EMAIL_PATTERN, TERMS_VERSION, safeNext } from "@/lib/auth/forms";
import { seeOther } from "@/lib/auth/redirect";
import { landingFor } from "@/lib/auth/routing";
import { publicEnv } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const fullName = String(form.get("name") ?? "").trim();
  const location = String(form.get("location") ?? "").trim();
  const acceptedTerms = form.get("terms") === "on" || form.get("terms") === "true";
  const next = safeNext(form.get("next"));

  // The register form is reachable from both account pages; send the message
  // back to whichever one the browser came from.
  const backPath = (request.headers.get("referer") ?? "").includes("/account/register")
    ? "/account/register"
    : "/account/sign-in";
  const back = (code: string) =>
    seeOther(`${backPath}?next=${encodeURIComponent(next)}&error=${code}`);

  if (fullName.length < 2) return back("name");
  if (location.length < 2) return back("location");
  if (!EMAIL_PATTERN.test(email)) return back("email");
  if (password.length < 8) return back("password-weak");
  if (!acceptedTerms) return back("terms");

  const supabase = await createServerSupabase();
  if (!supabase) return back("unconfigured");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${publicEnv.siteUrl}/auth/confirm?next=${encodeURIComponent(next)}`,
      data: {
        full_name: fullName,
        location,
        terms_version: TERMS_VERSION,
        terms_accepted_at: new Date().toISOString(),
      },
    },
  });

  if (error) return back("other");

  // With "Confirm email" switched off in Supabase the sign-up returns a live
  // session, so there is nothing to confirm and the adopter can go straight on.
  if (data.session) return seeOther(landingFor(false, next));

  return seeOther(
    `/account/sign-in?next=${encodeURIComponent(next)}&sent=${encodeURIComponent(email)}`,
  );
}
