-- Update salesforce_leads table to include specific lead fields
-- Run this in your Supabase SQL Editor

-- Add new columns for structured lead data
ALTER TABLE salesforce_leads
ADD COLUMN IF NOT EXISTS first_name TEXT,
ADD COLUMN IF NOT EXISTS last_name TEXT,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS departing_airport TEXT,
ADD COLUMN IF NOT EXISTS arriving_airport TEXT,
ADD COLUMN IF NOT EXISTS departure_date DATE,
ADD COLUMN IF NOT EXISTS return_date DATE,
ADD COLUMN IF NOT EXISTS departure_time TIME,
ADD COLUMN IF NOT EXISTS return_time TIME,
ADD COLUMN IF NOT EXISTS trip_type TEXT;

-- Add indexes for common queries
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_email ON salesforce_leads(email);
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_departure_date ON salesforce_leads(departure_date);
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_trip_type ON salesforce_leads(trip_type);
CREATE INDEX IF NOT EXISTS idx_salesforce_leads_phone ON salesforce_leads(phone_number);

-- Add check constraint for trip_type
ALTER TABLE salesforce_leads
DROP CONSTRAINT IF EXISTS check_trip_type;

ALTER TABLE salesforce_leads
ADD CONSTRAINT check_trip_type
CHECK (trip_type IN ('one-way', 'round-trip', 'multi-leg', NULL));

-- Optional: Add comment to table
COMMENT ON TABLE salesforce_leads IS 'Salesforce leads with parsed aviation charter details';
COMMENT ON COLUMN salesforce_leads.first_name IS 'Lead first name';
COMMENT ON COLUMN salesforce_leads.last_name IS 'Lead last name';
COMMENT ON COLUMN salesforce_leads.phone_number IS 'Contact phone number';
COMMENT ON COLUMN salesforce_leads.email IS 'Contact email address';
COMMENT ON COLUMN salesforce_leads.departing_airport IS 'Departure airport code (ICAO/IATA)';
COMMENT ON COLUMN salesforce_leads.arriving_airport IS 'Arrival airport code (ICAO/IATA)';
COMMENT ON COLUMN salesforce_leads.departure_date IS 'Trip departure date';
COMMENT ON COLUMN salesforce_leads.return_date IS 'Trip return date (for round trips)';
COMMENT ON COLUMN salesforce_leads.departure_time IS 'Preferred departure time';
COMMENT ON COLUMN salesforce_leads.return_time IS 'Preferred return time';
COMMENT ON COLUMN salesforce_leads.trip_type IS 'Type: one-way, round-trip, or multi-leg';
