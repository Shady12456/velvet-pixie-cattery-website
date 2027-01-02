import { cache } from "react";

import { checkStaff } from "@/lib/auth/staff";
import { createServerSupabase } from "@/lib/supabase/server";

export type Viewer = {
  id: string;
  email: string;
  emailConfirmed: boolean;
  isStaff: boolean;
  /** Set when the staff lookup itself failed, so the desk can say why. */
  staffError?: string;
  fullName?: string;
  location?: string;
};

async function loadViewer(): Promise<Viewer | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const email = data.user.email ?? "";
  const staff = await checkStaff(supabase, data.user.id, email);
  const metadata = data.user.user_metadata ?? {};

  return {
    id: data.user.id,
    email,
    emailConfirmed: Boolean(data.user.email_confirmed_at ?? data.user.confirmed_at),
    isStaff: staff.isStaff,
    staffError: staff.error,
    fullName: typeof metadata.full_name === "string" ? metadata.full_name : undefined,
    location: typeof metadata.location === "string" ? metadata.location : undefined,
  };
}

/**
 * The signed-in user for this request, or null. Cached per render pass so a
 * page can ask twice (layout + form) without hitting GoTrue twice.
 */
export const getViewer = cache(loadViewer);
