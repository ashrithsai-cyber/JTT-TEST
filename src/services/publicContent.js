import { defaultSiteSettings } from "../lib/siteDefaults.js";
import { publicSupabase } from "../lib/supabase.js";

export async function fetchPublicContent() {
  if (!publicSupabase) {
    return {
      configured: false,
      settings: defaultSiteSettings,
      courses: [],
      testimonials: [],
    };
  }

  const [settingsResult, coursesResult, testimonialsResult] = await Promise.all([
    publicSupabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
    publicSupabase
      .from("courses")
      .select("id,title,slug,category,description,learning_points,fee,fee_currency,format,image_path,sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    publicSupabase
      .from("testimonials")
      .select("id,student_name,review_text,photo_path")
      .eq("approval_status", "approved")
      .eq("permission_confirmed", true)
      .order("created_at", { ascending: false }),
  ]);

  const error = settingsResult.error || coursesResult.error || testimonialsResult.error;
  if (error) throw error;

  const settings = { ...defaultSiteSettings, ...settingsResult.data };
  settings.whatsapp_url ||= defaultSiteSettings.whatsapp_url;
  settings.instagram_url ||= defaultSiteSettings.instagram_url;

  return {
    configured: true,
    settings,
    courses: coursesResult.data ?? [],
    testimonials: testimonialsResult.data ?? [],
  };
}

export function getPublicMediaUrl(path) {
  if (!path || !publicSupabase) return "";
  const { data } = publicSupabase.storage.from("site-media").getPublicUrl(path);
  return data.publicUrl;
}

export async function createEnquiry(enquiry) {
  if (!publicSupabase) throw new Error("Supabase is not configured. Enquiries cannot be submitted yet.");
  const { error } = await publicSupabase.from("enquiries").insert({
    name: enquiry.name.trim(),
    email: enquiry.email.trim().toLowerCase(),
    message: enquiry.message.trim(),
    course_id: enquiry.courseId || null,
  });
  if (error) throw error;
}
