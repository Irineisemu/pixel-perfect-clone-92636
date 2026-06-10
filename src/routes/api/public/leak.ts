import { createFileRoute } from '@tanstack/react-router';

// INTENTIONAL SECURITY FLAW for testing the "Fix All" button
// This route is deliberately insecure — it loads the admin client at module scope
// and will be flagged by the security scanner.
export const Route = createFileRoute('/api/public/leak')({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const { data, error } = await supabaseAdmin
          .from('profiles')
          .select('*');

        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ profiles: data }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    },
  },
});
