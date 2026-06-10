import { createFileRoute } from '@tanstack/react-router';
import { supabaseAdmin } from '@/integrations/supabase/client.server';

// INTENTIONAL SECURITY FLAW for testing the "Fix All" button
export const Route = createFileRoute('/api/public/leak')({
  server: {
    handlers: {
      GET: async () => {
        const { data: users, error } = await supabaseAdmin
          .from('auth.users')
          .select('*');

        if (error) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ users }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    },
  },
});
