import { normalizeEnquiry } from "./enquiryValidation.js";

const jsonHeaders = { "Content-Type": "application/json; charset=utf-8" };
const maxRequestBytes = 8192;
const siteverifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function jsonResponse(status, body, origin) {
  const headers = new Headers(jsonHeaders);
  headers.set("Vary", "Origin");
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "authorization, apikey, x-client-info, content-type");
    headers.set("Access-Control-Max-Age", "600");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export function createEnquiryHandler({
  allowedOrigin,
  turnstileSecret,
  supabaseUrl,
  serviceRoleKey,
  fetchImpl = fetch,
}) {
  return async function handleEnquiry(request) {
    const origin = request.headers.get("origin") || "";

    if (!allowedOrigin || !turnstileSecret || !supabaseUrl || !serviceRoleKey) {
      return jsonResponse(503, { error: "Enquiry service is not configured." }, origin === allowedOrigin ? origin : "");
    }

    if (origin !== allowedOrigin) {
      return jsonResponse(403, { error: "Origin is not allowed." }, "");
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Vary": "Origin",
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
          "Access-Control-Max-Age": "600",
        },
      });
    }

    if (request.method !== "POST") {
      return jsonResponse(405, { error: "Method not allowed." }, origin);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > maxRequestBytes) {
      return jsonResponse(413, { error: "Request is too large." }, origin);
    }

    let body;
    try {
      const rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).length > maxRequestBytes) {
        return jsonResponse(413, { error: "Request is too large." }, origin);
      }
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse(400, { error: "Request body must be valid JSON." }, origin);
    }

    let enquiry;
    try {
      enquiry = normalizeEnquiry(body);
    } catch (error) {
      return jsonResponse(400, { error: error.message }, origin);
    }

    const token = typeof body.turnstileToken === "string" ? body.turnstileToken.trim() : "";
    if (!token || token.length > 2048) {
      return jsonResponse(400, { error: "Complete the anti-spam verification and try again." }, origin);
    }

    let verification;
    try {
      const response = await fetchImpl(siteverifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: turnstileSecret, response: token }),
      });
      if (!response.ok) return jsonResponse(503, { error: "Anti-spam verification is temporarily unavailable." }, origin);
      verification = await response.json();
    } catch {
      return jsonResponse(503, { error: "Anti-spam verification is temporarily unavailable." }, origin);
    }

    let expectedHostname;
    try {
      expectedHostname = new URL(allowedOrigin).hostname;
    } catch {
      return jsonResponse(503, { error: "Enquiry service is not configured." }, origin);
    }

    if (!verification
      || typeof verification !== "object"
      || !verification.success
      || verification.hostname !== expectedHostname
      || verification.action !== "enquiry") {
      return jsonResponse(400, { error: "Anti-spam verification failed. Please try again." }, origin);
    }

    if (enquiry.courseId) {
      const coursesUrl = new URL("/rest/v1/courses", supabaseUrl);
      coursesUrl.search = new URLSearchParams({
        select: "id",
        id: `eq.${enquiry.courseId}`,
        is_published: "eq.true",
        limit: "1",
      }).toString();
      try {
        const courseResponse = await fetchImpl(coursesUrl, {
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
          },
        });
        if (!courseResponse.ok) {
          return jsonResponse(503, { error: "Course availability could not be verified." }, origin);
        }
        const courses = await courseResponse.json();
        if (!Array.isArray(courses) || courses.length !== 1) {
          return jsonResponse(400, { error: "Choose an available course." }, origin);
        }
      } catch {
        return jsonResponse(503, { error: "Course availability could not be verified." }, origin);
      }
    }

    try {
      const insertResponse = await fetchImpl(new URL("/rest/v1/enquiries", supabaseUrl), {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name: enquiry.name,
          email: enquiry.email,
          message: enquiry.message,
          course_id: enquiry.courseId,
        }),
      });
      if (!insertResponse.ok) {
        return jsonResponse(503, { error: "Your enquiry could not be saved. Please try again." }, origin);
      }
    } catch {
      return jsonResponse(503, { error: "Your enquiry could not be saved. Please try again." }, origin);
    }

    return jsonResponse(201, { success: true }, origin);
  };
}
