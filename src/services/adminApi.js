import { supabase } from "../lib/adminSupabase.js";

function client() {
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
}

function throwOnError(result) {
  if (result.error) throw result.error;
  return result.data;
}

export async function fetchOverview() {
  const db = client();
  const [enquiries, courses, testimonials, recent] = await Promise.all([
    db.from("enquiries").select("id", { count: "exact", head: true }),
    db.from("courses").select("id", { count: "exact", head: true }),
    db.from("testimonials").select("id", { count: "exact", head: true }),
    db.from("enquiries").select("id,name,email,message,status,created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  for (const result of [enquiries, courses, testimonials, recent]) {
    if (result.error) throw result.error;
  }
  return {
    enquiryCount: enquiries.count ?? 0,
    courseCount: courses.count ?? 0,
    testimonialCount: testimonials.count ?? 0,
    recentEnquiries: recent.data ?? [],
  };
}

export async function fetchSettings() {
  const result = await client().from("site_settings").select("*").eq("id", "main").maybeSingle();
  return throwOnError(result);
}

export async function saveSettings(settings) {
  const result = await client()
    .from("site_settings")
    .upsert({ ...settings, id: "main" })
    .select()
    .single();
  return throwOnError(result);
}

export async function fetchCourses() {
  const result = await client().from("courses").select("*").order("sort_order").order("created_at", { ascending: false });
  return throwOnError(result) ?? [];
}

export async function fetchTestimonials() {
  const result = await client().from("testimonials").select("*").order("created_at", { ascending: false });
  return throwOnError(result) ?? [];
}

export async function fetchEnquiries() {
  const db = client();
  const [enquiries, courses] = await Promise.all([
    db.from("enquiries")
      .select("id,name,email,message,course_id,status,created_at")
      .order("created_at", { ascending: false }),
    db.from("courses").select("id,title"),
  ]);
  if (enquiries.error) throw enquiries.error;
  if (courses.error) throw courses.error;

  const courseTitles = new Map((courses.data ?? []).map((course) => [course.id, course.title]));
  return (enquiries.data ?? []).map((item) => ({
    ...item,
    courseTitle: item.course_id
      ? courseTitles.get(item.course_id) || "Course no longer available"
      : "General enquiry",
  }));
}

export async function saveRow(table, row) {
  const result = row.id
    ? await client().from(table).update(row).eq("id", row.id).select().single()
    : await client().from(table).insert(row).select().single();
  return throwOnError(result);
}

export async function deleteRow(table, id) {
  const result = await client().from(table).delete().eq("id", id);
  if (result.error) throw result.error;
}

export async function updateEnquiryStatus(id, status) {
  const result = await client().from("enquiries").update({ status }).eq("id", id).select().single();
  return throwOnError(result);
}

export async function listMedia() {
  const storage = client().storage.from("site-media");
  const folders = ["profiles", "courses", "testimonials", "general"];
  const results = await Promise.all(folders.map((folder) =>
    storage.list(folder, { limit: 100, sortBy: { column: "created_at", order: "desc" } }),
  ));
  const errors = results.find((result) => result.error);
  if (errors) throw errors.error;
  return results.flatMap((result, index) =>
    (result.data ?? [])
      .filter((item) => item.id)
      .map((item) => ({ ...item, path: `${folders[index]}/${item.name}` })),
  );
}

export async function uploadMedia(file, folder) {
  if (!file) throw new Error("Choose an image to upload.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a PNG, JPEG, or WebP image.");
  }
  if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");

  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const result = await client().storage.from("site-media").upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (result.error) throw result.error;
  return path;
}

export async function deleteMedia(path) {
  const result = await client().storage.from("site-media").remove([path]);
  if (result.error) throw result.error;
}

export async function getProfile(userId) {
  const result = await client().from("profiles").select("id,display_name,role").eq("id", userId).maybeSingle();
  return throwOnError(result);
}

export async function saveProfile(userId, displayName) {
  const result = await client()
    .from("profiles")
    .upsert({ id: userId, display_name: displayName.trim() })
    .select("id,display_name,role")
    .single();
  return throwOnError(result);
}

export async function updatePassword(password) {
  const { data, error } = await client().auth.updateUser({ password });
  if (error) throw error;
  return data.user;
}
