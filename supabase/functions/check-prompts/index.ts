import { handle } from "./check.ts";

declare const Deno: { env: { get(name: string): string | undefined }; serve(handler: (request: Request) => Promise<Response>): void };

const key = (name: string): string => JSON.parse(Deno.env.get(name) ?? "{}").default ?? "";

Deno.serve((request) => handle(request, {
  supabaseUrl: Deno.env.get("SUPABASE_URL")!,
  publishableKey: key("SUPABASE_PUBLISHABLE_KEYS"),
  secretKey: key("SUPABASE_SECRET_KEYS"),
  jevKey: Deno.env.get("TYPESAFE_API_KEY") ?? "",
}));
