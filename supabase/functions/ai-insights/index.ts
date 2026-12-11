// Supabase Edge Function: ai-insights
// Uses Gemini API (free-tier) ONLY on non-sensitive LEARN / CONNECT / Profile records.
// Confidential CARE well-being reflections and private journal entries are NEVER sent to third-party AI APIs.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const payload = await req.json();

    // Hard safety guard: strip any accidental confidential keys before sending externally
    const sanitizedContext = {
      scope: payload.scope, // 'learn' | 'connect' | 'profile'
      topicsNeedingRevision: payload.topicsNeedingRevision ?? [],
      interests: payload.interests ?? [],
      achievementsCount: payload.achievementsCount ?? 0,
      communicationStrengths: payload.communicationStrengths ?? [],
      goals: payload.goals ?? [],
    };

    if (!geminiKey) {
      return new Response(
        JSON.stringify({
          provider: 'deterministic-fallback',
          configured: false,
          message: 'GEMINI_API_KEY not configured on Edge Function; using local explainable insights.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const prompt = `You are an ethical, non-diagnostic educational mentor assistant for GROWTH360.
Never diagnose mental health, never assign a single numeric score or rank, and explain every recommendation strictly from the provided factual records:
${JSON.stringify(sanitizedContext)}
Return 3 concise, encouraging, actionable suggestions in plain JSON: { "summary": string, "recommendations": string[], "reasoning": string }.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
        }),
      },
    );

    if (!res.ok) {
      return new Response(
        JSON.stringify({
          provider: 'deterministic-fallback',
          configured: true,
          quotaOrApiError: res.status,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const parsed = JSON.parse(rawText);

    return new Response(
      JSON.stringify({
        provider: 'gemini-free-tier',
        configured: true,
        ...parsed,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ provider: 'deterministic-fallback', error: String(err) }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
