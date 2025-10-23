const express = require('express');
const path = require('path');
const { parseSalesforceLead } = require('./salesforceParser');
const { createClient } = require('@supabase/supabase-js');
const app = express();
const port = process.env.PORT || 3000;

// Initialize Supabase client (optional - falls back to in-memory if not configured)
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// Serve static frontend from client/dist (production build)
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));


// CORS middleware - allow Chrome extension requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// JSON body parsing (with increased limit for HTML)
app.use(express.json({ limit: '10mb' }));
app.use(express.text({ type: 'text/html', limit: '10mb' }));

// Simple API endpoint
app.get('/api/message', (req, res) => {
  res.json({
    message: 'Project Zippy — Hello from the API!',
    time: new Date().toISOString(),
  });
});

// In-memory stores (demo only)
const clients = [
  { id: 1, name: 'Acme Brokerage', contact: 'alice@acme.example', notes: '' },
];
const aircrafts = [
  { id: 1, type: 'Gulfstream G650', regs: 'N123GS', speed_kts: 516 },
];
const airports = [
  { id: 1, icao: 'KLAX', name: 'Los Angeles Intl', city: 'Los Angeles' },
];
const salesforceLeads = [];

// Clients API
app.get('/api/clients', (req, res) => res.json(clients));
app.post('/api/clients', (req, res) => {
  const { name, contact, notes } = req.body;
  const id = clients.length ? clients[clients.length - 1].id + 1 : 1;
  const c = { id, name, contact, notes: notes || '' };
  clients.push(c);
  res.status(201).json(c);
});

// Aircrafts API
app.get('/api/aircrafts', (req, res) => res.json(aircrafts));
app.post('/api/aircrafts', (req, res) => {
  const { type, regs, speed_kts } = req.body;
  const id = aircrafts.length ? aircrafts[aircrafts.length - 1].id + 1 : 1;
  const a = { id, type, regs, speed_kts };
  aircrafts.push(a);
  res.status(201).json(a);
});

// Airports API
app.get('/api/airports', (req, res) => res.json(airports));
app.post('/api/airports', (req, res) => {
  const { icao, name, city } = req.body;
  const id = airports.length ? airports[airports.length - 1].id + 1 : 1;
  const a = { id, icao, name, city };
  airports.push(a);
  res.status(201).json(a);
});

// Salesforce Leads API
app.get('/api/leads', (req, res) => {
  // Return leads sorted by priority (high first) and most recent
  const sorted = salesforceLeads.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    if (priorityOrder[b.analysis.priority] !== priorityOrder[a.analysis.priority]) {
      return priorityOrder[b.analysis.priority] - priorityOrder[a.analysis.priority];
    }
    return new Date(b.parsedAt) - new Date(a.parsedAt);
  });
  res.json(sorted);
});

app.post('/api/leads/salesforce', async (req, res) => {
  try {
    // Accept both raw HTML (text/html) or JSON with html field
    let html;
    if (typeof req.body === 'string') {
      html = req.body;
    } else if (req.body.html) {
      html = req.body.html;
    } else {
      return res.status(400).json({ error: 'No HTML provided. Send raw HTML or { html: "..." }' });
    }

    // Parse the Salesforce lead
    const parsedLead = parseSalesforceLead(html);

    // Save to Supabase if configured, otherwise use in-memory
    if (supabase) {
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

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      // Return the saved lead from Supabase
      return res.status(201).json(data);
    } else {
      // Fallback to in-memory storage
      const id = salesforceLeads.length ? salesforceLeads[salesforceLeads.length - 1].id + 1 : 1;
      const lead = { id, ...parsedLead };
      salesforceLeads.push(lead);
      return res.status(201).json(lead);
    }
  } catch (error) {
    console.error('Error parsing Salesforce lead:', error);
    res.status(500).json({ error: 'Failed to parse lead', details: error.message });
  }
});

app.get('/api/leads/:id', (req, res) => {
  const lead = salesforceLeads.find(l => l.id === parseInt(req.params.id));
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  res.json(lead);
});

app.delete('/api/leads/:id', (req, res) => {
  const index = salesforceLeads.findIndex(l => l.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  salesforceLeads.splice(index, 1);
  res.status(204).send();
});

// Health check
app.get('/health', (req, res) => res.send('ok'));

// SPA fallback to index.html for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Project Zippy listening on port ${port}`);
});
