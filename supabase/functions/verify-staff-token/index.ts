// Supabase Edge Function: verify-staff-token
// Server-side validation of staff access tokens against hashed credentials.
// Never exposes raw tokens, salts, or hashes to the client.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ verified: false, error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Verify the caller's Supabase Auth JWT first
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ verified: false, error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { accessToken } = await req.json();
    if (!accessToken || typeof accessToken !== 'string' || accessToken.trim().length < 12) {
      return new Response(JSON.stringify({ verified: false, error: 'Invalid staff access token format' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch active credentials bound to this authenticated staff user
    const { data: creds, error: credErr } = await adminClient
      .from('staff_access_credentials')
      .select('id, token_hash, token_salt, granted_role, expires_at, revoked_at, use_count')
      .eq('staff_user_id', userData.user.id)
      .is('revoked_at', null);

    if (credErr || !creds || creds.length === 0) {
      await adminClient.from('audit_logs').insert({
        actor_user_id: userData.user.id,
        action: 'STAFF_TOKEN_REJECTED',
        resource_type: 'staff_access_credentials',
        metadata: { reason: 'no_active_credential' },
      });
      return new Response(JSON.stringify({ verified: false, error: 'No active staff credential found for this account' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const now = new Date();
    let matchedCred = null;
    for (const c of creds) {
      if (new Date(c.expires_at) <= now) continue;
      const computed = await sha256Hex(`${c.token_salt}:${accessToken.trim()}`);
      if (computed === c.token_hash) {
        matchedCred = c;
        break;
      }
    }

    if (!matchedCred) {
      await adminClient.from('audit_logs').insert({
        actor_user_id: userData.user.id,
        action: 'STAFF_TOKEN_REJECTED',
        resource_type: 'staff_access_credentials',
        metadata: { reason: 'hash_mismatch_or_expired' },
      });
      return new Response(JSON.stringify({ verified: false, error: 'Staff access token is invalid or expired' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await adminClient
      .from('staff_access_credentials')
      .update({ last_used_at: now.toISOString(), use_count: matchedCred.use_count + 1 })
      .eq('id', matchedCred.id);

    await adminClient.from('audit_logs').insert({
      actor_user_id: userData.user.id,
      action: 'STAFF_TOKEN_VERIFIED',
      resource_type: 'staff_access_credentials',
      resource_id: matchedCred.id,
      metadata: { granted_role: matchedCred.granted_role },
    });

    return new Response(
      JSON.stringify({
        verified: true,
        grantedRole: matchedCred.granted_role,
        expiresAt: matchedCred.expires_at,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ verified: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
