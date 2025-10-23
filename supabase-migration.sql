-- Create salesforce_leads table in Supabase
CREATE TABLE IF NOT EXISTS salesforce_leads (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  html TEXT,
  fields JSONB DEFAULT '{}'::jsonb,
  analysis JSONB DEFAULT '{}'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  parsed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS (Row Level Security) policies
ALTER TABLE salesforce_leads ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own leads
CREATE POLICY "Users can read own leads"
  ON salesforce_leads
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own leads
CREATE POLICY "Users can insert own leads"
  ON salesforce_leads
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own leads
CREATE POLICY "Users can delete own leads"
  ON salesforce_leads
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_user_id ON salesforce_leads(user_id);
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_created_at ON salesforce_leads(created_at DESC);
