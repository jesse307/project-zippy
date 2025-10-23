const { createClient } = require('@supabase/supabase-js');
const cheerio = require('cheerio');

// Salesforce HTML parser
function parseSalesforceLead(html) {
  const $ = cheerio.load(html);
  const lead = {
    rawHtml: html,
    parsedAt: new Date().toISOString(),
    fields: {},
    metadata: {}
  };

  // Extract fields using common Salesforce selectors
  const extractField = (label) => {
    const text = $(`*:contains("${label}")`).first().parent().text();
    return text ? text.replace(label, '').trim() : null;
  };

  lead.fields.name = extractField('Name') || extractField('Lead Name') || extractField('Full Name');
  lead.fields.company = extractField('Company') || extractField('Account');
  lead.fields.email = extractField('Email') || extractField('E-mail');
  lead.fields.phone = extractField('Phone') || extractField('Telephone');
  lead.fields.title = extractField('Title') || extractField('Job Title');
  lead.fields.status = extractField('Status') || extractField('Lead Status');
  lead.fields.source = extractField('Lead Source') || extractField('Source');

  // Fallback: extract email with regex
  if (!lead.fields.email) {
    const emailMatch = html.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    if (emailMatch) lead.fields.email = emailMatch[1];
  }

  // Analyze the lead
  const analysis = analyzeLead(lead.fields);

  return {
    ...lead,
    fields: lead.fields,
    analysis
  };
}

function analyzeLead(fields) {
  let score = 0;
  const insights = [];
  const flags = [];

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
    if (/ceo|president|director|vp|vice president|chief|owner|founder/i.test(fields.title)) {
      score += 15;
      insights.push('Decision maker role identified');
    }
  }

  if (fields.status) {
    if (/qualified|hot|warm|interested/i.test(fields.status)) {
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

  return { score, priority, insights, flags, nextSteps };
}

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { html } = req.body;

    if (!html) {
      return res.status(400).json({ error: 'No HTML provided' });
    }

    // Parse the lead
    const parsedLead = parseSalesforceLead(html);

    // Initialize Supabase client
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.VITE_SUPABASE_ANON_KEY
    );

    // Insert into Supabase
    const { data, error } = await supabase
      .from('salesforce_leads')
      .insert([{
        html: parsedLead.rawHtml,
        fields: parsedLead.fields,
        analysis: parsedLead.analysis,
        metadata: parsedLead.metadata,
        parsed_at: parsedLead.parsedAt
      }])
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json(data);

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      error: 'Failed to parse lead',
      details: error.message
    });
  }
};
