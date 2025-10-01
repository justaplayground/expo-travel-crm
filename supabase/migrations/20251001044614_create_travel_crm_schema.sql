/*
  # Travel Agent CRM Database Schema

  ## Overview
  Complete database schema for a mobile CRM application designed for travel agents.
  This migration creates all necessary tables with proper relationships, constraints, 
  and Row Level Security policies.

  ## Tables Created

  ### 1. profiles
  - Extends Supabase auth.users with agent profile information
  - Fields: id (uuid), full_name, phone, agency_name, created_at, updated_at
  
  ### 2. clients
  - Stores travel agent's client information
  - Fields: id, agent_id, full_name, email, phone, status, tags, notes, preferences
  - Status: lead, active, inactive, archived
  - Includes client preferences and tags for segmentation

  ### 3. destinations
  - Master list of destinations for quick selection
  - Fields: id, name, country, description, popular
  
  ### 4. bookings
  - Tracks client bookings and trip details
  - Fields: id, agent_id, client_id, destination_id, status, booking_reference, 
    trip_start_date, trip_end_date, total_amount, deposit_amount, notes
  - Status: inquiry, confirmed, completed, cancelled
  - Links to clients and destinations

  ### 5. commissions
  - Tracks agent commissions from bookings
  - Fields: id, agent_id, booking_id, amount, commission_rate, status, 
    expected_date, received_date, notes
  - Status: pending, received, disputed
  
  ### 6. tasks
  - Task and reminder management
  - Fields: id, agent_id, client_id, title, description, due_date, priority,
    status, completed_at
  - Priority: low, medium, high
  - Status: pending, completed, cancelled

  ### 7. interactions
  - Communication log with clients
  - Fields: id, agent_id, client_id, type, subject, notes, interaction_date
  - Type: call, email, meeting, message, other

  ## Security
  - Row Level Security enabled on all tables
  - Policies ensure agents can only access their own data
  - Separate policies for select, insert, update, delete operations
  
  ## Indexes
  - Performance indexes on foreign keys and frequently queried fields
  - Composite indexes for common query patterns
*/

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text,
  agency_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- CLIENTS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text,
  phone text,
  status text NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'active', 'inactive', 'archived')),
  tags text[] DEFAULT '{}',
  notes text DEFAULT '',
  preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view own clients"
  ON clients FOR SELECT
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can insert own clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update own clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (auth.uid() = agent_id)
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can delete own clients"
  ON clients FOR DELETE
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE INDEX IF NOT EXISTS idx_clients_agent_id ON clients(agent_id);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);
CREATE INDEX IF NOT EXISTS idx_clients_created_at ON clients(created_at DESC);

-- ============================================================
-- DESTINATIONS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  country text NOT NULL,
  description text DEFAULT '',
  popular boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view destinations"
  ON destinations FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_destinations_popular ON destinations(popular);
CREATE INDEX IF NOT EXISTS idx_destinations_country ON destinations(country);

-- ============================================================
-- BOOKINGS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  destination_id uuid REFERENCES destinations(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'inquiry' CHECK (status IN ('inquiry', 'confirmed', 'completed', 'cancelled')),
  booking_reference text,
  trip_start_date date,
  trip_end_date date,
  total_amount numeric(10, 2) DEFAULT 0,
  deposit_amount numeric(10, 2) DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can insert own bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = agent_id)
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can delete own bookings"
  ON bookings FOR DELETE
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE INDEX IF NOT EXISTS idx_bookings_agent_id ON bookings(agent_id);
CREATE INDEX IF NOT EXISTS idx_bookings_client_id ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_trip_start_date ON bookings(trip_start_date DESC);

-- ============================================================
-- COMMISSIONS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS commissions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL,
  amount numeric(10, 2) NOT NULL DEFAULT 0,
  commission_rate numeric(5, 2) DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'disputed')),
  expected_date date,
  received_date date,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view own commissions"
  ON commissions FOR SELECT
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can insert own commissions"
  ON commissions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update own commissions"
  ON commissions FOR UPDATE
  TO authenticated
  USING (auth.uid() = agent_id)
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can delete own commissions"
  ON commissions FOR DELETE
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE INDEX IF NOT EXISTS idx_commissions_agent_id ON commissions(agent_id);
CREATE INDEX IF NOT EXISTS idx_commissions_booking_id ON commissions(booking_id);
CREATE INDEX IF NOT EXISTS idx_commissions_status ON commissions(status);
CREATE INDEX IF NOT EXISTS idx_commissions_expected_date ON commissions(expected_date DESC);

-- ============================================================
-- TASKS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  due_date timestamptz,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view own tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can insert own tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update own tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING (auth.uid() = agent_id)
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can delete own tasks"
  ON tasks FOR DELETE
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE INDEX IF NOT EXISTS idx_tasks_agent_id ON tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_tasks_client_id ON tasks(client_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);

-- ============================================================
-- INTERACTIONS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS interactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'call' CHECK (type IN ('call', 'email', 'meeting', 'message', 'other')),
  subject text NOT NULL,
  notes text DEFAULT '',
  interaction_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Agents can view own interactions"
  ON interactions FOR SELECT
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can insert own interactions"
  ON interactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can update own interactions"
  ON interactions FOR UPDATE
  TO authenticated
  USING (auth.uid() = agent_id)
  WITH CHECK (auth.uid() = agent_id);

CREATE POLICY "Agents can delete own interactions"
  ON interactions FOR DELETE
  TO authenticated
  USING (auth.uid() = agent_id);

CREATE INDEX IF NOT EXISTS idx_interactions_agent_id ON interactions(agent_id);
CREATE INDEX IF NOT EXISTS idx_interactions_client_id ON interactions(client_id);
CREATE INDEX IF NOT EXISTS idx_interactions_date ON interactions(interaction_date DESC);

-- ============================================================
-- SEED DATA - Popular Destinations
-- ============================================================

INSERT INTO destinations (name, country, popular) VALUES
  ('Paris', 'France', true),
  ('London', 'United Kingdom', true),
  ('Rome', 'Italy', true),
  ('Barcelona', 'Spain', true),
  ('Tokyo', 'Japan', true),
  ('Dubai', 'United Arab Emirates', true),
  ('New York City', 'United States', true),
  ('Bali', 'Indonesia', true),
  ('Santorini', 'Greece', true),
  ('Maldives', 'Maldives', true),
  ('Bangkok', 'Thailand', true),
  ('Sydney', 'Australia', true),
  ('Cancun', 'Mexico', true),
  ('Amsterdam', 'Netherlands', true),
  ('Singapore', 'Singapore', true)
ON CONFLICT DO NOTHING;