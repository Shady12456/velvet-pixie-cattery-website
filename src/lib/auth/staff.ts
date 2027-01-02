import type { SupabaseClient } from "@supabase/supabase-js";

import { serverEnv } from "@/lib/env";

export type StaffCheck = {
  isStaff: boolean;
  /** Why the database could not answer, when it could not. */
  error?: string;
};

/**
 * Staff access is a row in `public.staff`, or an address in STAFF_EMAILS.
 *
 * The row is read through `is_staff()`, a security-definer function, rather
 * than a select on the table: the function answers even when the table's own
 * select policy is missing, which is the usual reason a freshly granted
 * breeder still looks like an ordinary account.
 *
 * STAFF_EMAILS exists so the desk can be opened from the Vercel dashboard,
 * without the SQL editor and without copying a UUID by hand.
 */
export async function checkStaff(
  supabase: SupabaseClient,
  userId: string,
  email: string,
): Promise<StaffCheck> {
  if (staffEmails().includes(email.trim().toLowerCase())) return { isStaff: true };

  const rpc = await supabase.rpc("is_staff");
  if (!rpc.error) return { isStaff: rpc.data === true };

  const { data, error } = await supabase
    .from("staff")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return { isStaff: false, error: error.message };
  return { isStaff: Boolean(data) };
}

function staffEmails(): string[] {
  return serverEnv.staffEmails
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}
