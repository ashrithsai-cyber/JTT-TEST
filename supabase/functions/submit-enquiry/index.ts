import { createEnquiryHandler } from "../../../src/lib/enquiryEndpoint.js";

Deno.serve(createEnquiryHandler({
  allowedOrigin: Deno.env.get("APP_ALLOWED_ORIGIN") || "",
  turnstileSecret: Deno.env.get("TURNSTILE_SECRET_KEY") || "",
  supabaseUrl: Deno.env.get("SUPABASE_URL") || "",
  serviceRoleKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "",
}));
