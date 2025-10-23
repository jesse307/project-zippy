const { createClient } = require('@supabase/supabase-js');

module.exports = async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { html, url, timestamp, title } = req.body;

    if (!html) {
      return res.status(400).json({ error: 'No HTML provided' });
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.VITE_SUPABASE_ANON_KEY
    );

    // Insert raw lead data into Supabase
    // Your n8n workflow or frontend can parse the HTML later
    const { data, error } = await supabase
      .from('salesforce_leads')
      .insert([{
        html: html,
        metadata: {
          source_url: url,
          page_title: title,
          captured_at: timestamp
        },
        parsed_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json({
      success: true,
      message: 'Lead saved successfully',
      id: data.id
    });

  } catch (error) {
    console.error('Error saving lead:', error);
    return res.status(500).json({
      error: 'Failed to save lead',
      details: error.message
    });
  }
};
