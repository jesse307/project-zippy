// Supabase Edge Function: analyze-salesforce-lead
// Deploy this to: https://cgowhtgqbmqrhuhltewr.supabase.co/functions/v1/analyze-salesforce-lead

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// HTML parsing function (simplified cheerio alternative for Deno)
function parseSalesforceLead(html: string) {
  const lead = {
    rawHtml: html,
    parsedAt: new Date().toISOString(),
    fields: {} as any,
    metadata: {} as any
  };

  // Extract common Salesforce fields using regex
  const extractField = (pattern: RegExp) => {
    const match = html.match(pattern);
    return match ? match[1].trim() : null;
  };

  // Common field patterns
  lead.fields.name = extractField(/(?:Name|Lead Name|Full Name)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.company = extractField(/(?:Company|Account|Organization)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.email = extractField(/(?:Email|E-mail)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.phone = extractField(/(?:Phone|Telephone|Mobile)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.title = extractField(/(?:Title|Job Title|Position)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.status = extractField(/(?:Status|Lead Status)[:\s]*<[^>]*>([^<]+)/i);
  lead.fields.source = extractField(/(?:Lead Source|Source)[:\s]*<[^>]*>([^<]+)/i);

  // Extract email from anywhere in HTML if not found above
  if (!lead.fields.email) {
    const emailMatch = html.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    if (emailMatch) lead.fields.email = emailMatch[1];
  }

  // Analyze lead
  const analysis = analyzeLead(lead.fields);

  return {
    ...lead,
    fields: lead.fields,
    analysis
  };
}

function analyzeLead(fields: any) {
  let score = 0;
  const insights = [];
  const flags = [];

  // Scoring logic
  if (fields.company) {
    score += 20;
    insights.push(`Company identified: ${fields.company}`);
  } else {
    flags.push('Missing company name');
  }

  if (fields.email) {
    score += 15;
    const domain = fields.email.split('@')[1];
    if (domain && !domain.match(/gmail|yahoo|hotmail|outlook/i)) {
      score += 10;
      insights.push('Business email domain detected');
    }
  } else {
    flags.push('Missing email');
  }

  if (fields.phone) {
    score += 15;
    insights.push('Contact number available');
  } else {
    flags.push('Missing phone number');
  }

  if (fields.title) {
    score += 10;
    const decisionMakers = /ceo|president|director|vp|vice president|chief|owner|founder/i;
    if (decisionMakers.test(fields.title)) {
      score += 15;
      insights.push('Decision maker role identified');
    }
  }

  if (fields.status) {
    const qualifiedStatuses = /qualified|hot|warm|interested/i;
    if (qualifiedStatuses.test(fields.status)) {
      score += 20;
      insights.push(`Qualified status: ${fields.status}`);
    } else if (/cold|unqualified/i.test(fields.status)) {
      score -= 10;
      flags.push('Lead marked as cold or unqualified');
    }
  }

  if (fields.source) {
    if (/referral|partner/i.test(fields.source)) {
      score += 15;
      insights.push('Referral or partner lead');
    } else if (/web|website|online/i.test(fields.source)) {
      score += 10;
    }
  }

  // Determine priority
  let priority = 'low';
  let nextSteps = [];

  if (score >= 70) {
    priority = 'high';
    nextSteps = [
      'Contact within 1 hour',
      'Assign to senior sales rep',
      'Prepare personalized pitch',
      'Schedule demo/meeting ASAP'
    ];
  } else if (score >= 40) {
    priority = 'medium';
    nextSteps = [
      'Contact within 24 hours',
      'Research company background',
      'Send introductory email',
      'Follow up with phone call in 2-3 days'
    ];
  } else {
    priority = 'low';
    nextSteps = [
      'Add to nurture sequence',
      'Gather missing information',
      'Monitor for engagement',
      'Follow up in 3-5 days'
    ];
  }

  return {
    score,
    priority,
    insights,
    flags,
    nextSteps
  };
}

serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get request body
    const { html } = await req.json()

    if (!html) {
      return new Response(
        JSON.stringify({ error: 'No HTML provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse the lead
    const parsedLead = parseSalesforceLead(html)

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // Insert into database
    const { data, error } = await supabaseClient
      .from('salesforce_leads')
      .insert([{
        html: parsedLead.rawHtml,
        fields: parsedLead.fields,
        analysis: parsedLead.analysis,
        metadata: parsedLead.metadata,
        parsed_at: parsedLead.parsedAt
      }])
      .select()
      .single()

    if (error) throw error

    return new Response(
      JSON.stringify(data),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
