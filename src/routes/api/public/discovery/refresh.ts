/**
 * Endpoint chamado pelo pg_cron diário (06:00 UTC).
 * Auth: header `apikey` deve bater com SUPABASE_PUBLISHABLE_KEY.
 */
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { enqueueLawyerRefreshJobs } from "@/lib/lawyer.functions";

export const Route = createFileRoute("/api/public/discovery/refresh")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Autentica o chamador (pg_cron) com o service-role key, que nunca é
        // exposto ao cliente. O publishable key é público e não serve como auth.
        const authHeader = request.headers.get("authorization");
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!serviceKey || authHeader !== `Bearer ${serviceKey}`) {
          return new Response("unauthorized", { status: 401 });
        }
        try {
          const r = await enqueueLawyerRefreshJobs();
          return Response.json({ ok: true, ...r });
        } catch (err) {
          console.error("[discovery refresh] error", err);
          return Response.json({ ok: false, error: String(err) }, { status: 500 });
        }
      },
    },
  },
});
