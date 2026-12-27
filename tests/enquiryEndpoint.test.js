import assert from "node:assert/strict";
import test from "node:test";
import { createEnquiryHandler } from "../src/lib/enquiryEndpoint.js";

const allowedOrigin = "https://example.test";
const config = {
  allowedOrigin,
  turnstileSecret: "test-secret",
  supabaseUrl: "https://project.supabase.co",
  serviceRoleKey: "test-service-key",
};
const validPayload = {
  name: "Alex Doe",
  email: "alex@example.test",
  message: "Please send course information.",
  courseId: null,
  turnstileToken: "captcha-token",
};

function request(body, origin = allowedOrigin, method = "POST") {
  return new Request("https://project.supabase.co/functions/v1/submit-enquiry", {
    method,
    headers: {
      Origin: origin,
      ...(body === undefined ? {} : { "Content-Type": "application/json", "Content-Length": String(JSON.stringify(body).length) }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function successfulFetch(calls) {
  return async (url, options) => {
    calls.push({ url: String(url), options });
    if (String(url) === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      return Response.json({ success: true, hostname: "example.test", action: "enquiry" });
    }
    return new Response(null, { status: 201 });
  };
}

test("submit-enquiry verifies the challenge and inserts only normalized data", async () => {
  const calls = [];
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: successfulFetch(calls),
  })(request(validPayload));

  assert.equal(response.status, 201);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options.method, "POST");
  assert.deepEqual(JSON.parse(calls[1].options.body), {
    name: "Alex Doe",
    email: "alex@example.test",
    message: "Please send course information.",
    course_id: null,
  });
  assert.equal(calls[1].options.headers.Authorization, "Bearer test-service-key");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), allowedOrigin);
});

test("submit-enquiry checks that a selected course is currently published", async () => {
  const calls = [];
  const validCourseId = "11111111-1111-4111-8111-111111111111";
  const fetchImpl = async (url, options) => {
    calls.push({ url: String(url), options });
    if (String(url) === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      return Response.json({ success: true, hostname: "example.test", action: "enquiry" });
    }
    if (String(url).includes("/rest/v1/courses?")) {
      return Response.json([{ id: validCourseId }]);
    }
    return new Response(null, { status: 201 });
  };
  const response = await createEnquiryHandler({ ...config, fetchImpl })(
    request({ ...validPayload, courseId: validCourseId }),
  );

  assert.equal(response.status, 201);
  assert.match(calls[1].url, /is_published=eq\.true/);
  assert.equal(calls.length, 3);
});

test("submit-enquiry rejects invalid origins before calling external services", async () => {
  let fetchCount = 0;
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: async () => { fetchCount += 1; },
  })(request(validPayload, "https://attacker.test"));

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal(fetchCount, 0);
});

test("submit-enquiry rejects failed or mismatched Turnstile verification", async () => {
  let fetchCount = 0;
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: async () => {
      fetchCount += 1;
      return Response.json({ success: true, hostname: "attacker.test", action: "enquiry" });
    },
  })(request(validPayload));

  assert.equal(response.status, 400);
  assert.equal(fetchCount, 1);
  assert.equal((await response.json()).error, "Anti-spam verification failed. Please try again.");
});

test("submit-enquiry rejects malformed Turnstile responses without inserting", async () => {
  let fetchCount = 0;
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: async () => {
      fetchCount += 1;
      return Response.json(null);
    },
  })(request(validPayload));

  assert.equal(response.status, 400);
  assert.equal(fetchCount, 1);
});

test("submit-enquiry rejects malformed data before CAPTCHA verification", async () => {
  let fetchCount = 0;
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: async () => { fetchCount += 1; },
  })(request({ ...validPayload, email: "bad" }));

  assert.equal(response.status, 400);
  assert.equal(fetchCount, 0);
});

test("submit-enquiry returns a controlled error when required secrets are absent", async () => {
  const response = await createEnquiryHandler({
    ...config,
    turnstileSecret: "",
    fetchImpl: async () => assert.fail("Unconfigured service must not call dependencies"),
  })(request(validPayload));

  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "Enquiry service is not configured.");
});

test("submit-enquiry handles preflight only for its configured origin", async () => {
  const response = await createEnquiryHandler({
    ...config,
    fetchImpl: async () => assert.fail("Preflight must not call dependencies"),
  })(request(undefined, allowedOrigin, "OPTIONS"));

  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), allowedOrigin);
});
