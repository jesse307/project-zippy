const cheerio = require('cheerio');

/**
 * Parse Salesforce lead HTML and extract structured data
 * @param {string} html - Raw HTML from Salesforce lead page
 * @returns {object} Parsed lead data with analysis
 */
function parseSalesforceLead(html) {
  const $ = cheerio.load(html);

  // Initialize lead object
  const lead = {
    rawHtml: html,
    parsedAt: new Date().toISOString(),
    fields: {},
    metadata: {}
  };

  // Common Salesforce field patterns
  // Try multiple strategies to extract data

  // Strategy 1: Look for label/value pairs in detail rows
  $('tr').each((i, row) => {
    const $row = $(row);
    const label = $row.find('td.labelCol, td.pbHeader, th').first().text().trim();
    const value = $row.find('td.dataCol, td.pbBody, td').last().text().trim();

    if (label && value && label !== value) {
      const cleanLabel = label.replace(/[:*]/g, '').trim().toLowerCase();
      lead.fields[cleanLabel] = value;
    }
  });

  // Strategy 2: Look for specific field IDs/classes
  const fieldMappings = [
    { selector: '[id*="Name"], [data-field*="Name"]', key: 'name' },
    { selector: '[id*="Company"], [data-field*="Company"]', key: 'company' },
    { selector: '[id*="Email"], [data-field*="Email"]', key: 'email' },
    { selector: '[id*="Phone"], [data-field*="Phone"]', key: 'phone' },
    { selector: '[id*="Title"], [data-field*="Title"]', key: 'title' },
    { selector: '[id*="Status"], [data-field*="Status"]', key: 'status' },
    { selector: '[id*="LeadSource"], [data-field*="Source"]', key: 'source' },
    { selector: '[id*="Industry"], [data-field*="Industry"]', key: 'industry' },
    { selector: '[id*="Website"], [data-field*="Website"]', key: 'website' },
    { selector: '[id*="Description"], [data-field*="Description"]', key: 'description' },
  ];

  fieldMappings.forEach(({ selector, key }) => {
    const value = $(selector).text().trim() || $(selector).val();
    if (value && !lead.fields[key]) {
      lead.fields[key] = value;
    }
  });

  // Extract metadata
  lead.metadata.pageTitle = $('title').text().trim();
  lead.metadata.recordId = extractRecordId(html);
  lead.metadata.fieldCount = Object.keys(lead.fields).length;

  // Normalize common field names
  const normalized = normalizeFields(lead.fields);

  return {
    ...lead,
    fields: normalized,
    analysis: analyzeLead(normalized)
  };
}

/**
 * Extract Salesforce record ID from HTML
 */
function extractRecordId(html) {
  const match = html.match(/\/([a-zA-Z0-9]{15,18})\//);
  return match ? match[1] : null;
}

/**
 * Normalize field names to standard keys
 */
function normalizeFields(fields) {
  const normalized = { ...fields };

  // Map variations to standard keys
  const keyMappings = {
    'lead name': 'name',
    'full name': 'name',
    'contact name': 'name',
    'company name': 'company',
    'account name': 'company',
    'organization': 'company',
    'email address': 'email',
    'e-mail': 'email',
    'phone number': 'phone',
    'mobile': 'mobilePhone',
    'job title': 'title',
    'lead status': 'status',
    'lead source': 'source',
  };

  Object.keys(keyMappings).forEach(oldKey => {
    if (normalized[oldKey] && !normalized[keyMappings[oldKey]]) {
      normalized[keyMappings[oldKey]] = normalized[oldKey];
      delete normalized[oldKey];
    }
  });

  return normalized;
}

/**
 * Analyze lead data and provide insights
 */
function analyzeLead(fields) {
  const analysis = {
    score: 0,
    priority: 'low',
    nextSteps: [],
    insights: [],
    flags: []
  };

  // Scoring logic
  let score = 0;

  // Has company name (important for B2B)
  if (fields.company) {
    score += 20;
    analysis.insights.push('Company name provided');
  } else {
    analysis.flags.push('Missing company name');
  }

  // Has email
  if (fields.email) {
    score += 15;
    if (fields.email.includes('@gmail.com') || fields.email.includes('@yahoo.com')) {
      analysis.insights.push('Personal email domain');
    } else {
      score += 10;
      analysis.insights.push('Business email domain');
    }
  } else {
    analysis.flags.push('Missing email');
  }

  // Has phone
  if (fields.phone || fields.mobilePhone) {
    score += 15;
  } else {
    analysis.flags.push('Missing phone number');
  }

  // Has title
  if (fields.title) {
    score += 10;
    const title = fields.title.toLowerCase();
    if (title.includes('ceo') || title.includes('founder') || title.includes('owner')) {
      score += 15;
      analysis.insights.push('Decision maker title detected');
    } else if (title.includes('director') || title.includes('vp') || title.includes('manager')) {
      score += 10;
      analysis.insights.push('Management level contact');
    }
  }

  // Check lead status
  if (fields.status) {
    const status = fields.status.toLowerCase();
    if (status.includes('qualified')) {
      score += 20;
      analysis.insights.push('Lead is qualified');
    } else if (status.includes('new') || status.includes('open')) {
      score += 10;
      analysis.insights.push('New/Open lead');
    } else if (status.includes('contacted')) {
      score += 5;
    }
  }

  // Check industry
  if (fields.industry) {
    score += 5;
    analysis.insights.push(`Industry: ${fields.industry}`);
  }

  // Check source
  if (fields.source) {
    const source = fields.source.toLowerCase();
    if (source.includes('referral')) {
      score += 15;
      analysis.insights.push('Referral source (high quality)');
    } else if (source.includes('website') || source.includes('web')) {
      score += 10;
      analysis.insights.push('Inbound web lead');
    }
  }

  analysis.score = Math.min(score, 100);

  // Determine priority
  if (analysis.score >= 70) {
    analysis.priority = 'high';
  } else if (analysis.score >= 40) {
    analysis.priority = 'medium';
  } else {
    analysis.priority = 'low';
  }

  // Generate next steps
  if (analysis.priority === 'high') {
    analysis.nextSteps = [
      'Contact within 1 hour',
      'Personalize outreach based on company/title',
      'Prepare custom flight solution',
      'Schedule discovery call'
    ];
  } else if (analysis.priority === 'medium') {
    analysis.nextSteps = [
      'Contact within 24 hours',
      'Send introduction email',
      'Research company background',
      'Qualify budget and timeline'
    ];
  } else {
    analysis.nextSteps = [
      'Add to nurture sequence',
      'Gather missing information',
      'Monitor for engagement',
      'Follow up in 3-5 days'
    ];
  }

  return analysis;
}

module.exports = {
  parseSalesforceLead,
  analyzeLead
};
