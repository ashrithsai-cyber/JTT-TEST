const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function normalizeEnquiry(input) {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
  const message = typeof input?.message === "string" ? input.message.trim() : "";
  const rawCourseId = input?.courseId;
  const courseId = rawCourseId == null || rawCourseId === "" ? null : String(rawCourseId);

  if (name.length < 2 || name.length > 80) {
    throw new Error("Enter a name between 2 and 80 characters.");
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    throw new Error("Enter a valid email address.");
  }
  if (message.length < 10 || message.length > 1200) {
    throw new Error("Enter a message between 10 and 1200 characters.");
  }
  if (courseId && !uuidPattern.test(courseId)) {
    throw new Error("Choose a valid course.");
  }

  return { name, email, message, courseId };
}
