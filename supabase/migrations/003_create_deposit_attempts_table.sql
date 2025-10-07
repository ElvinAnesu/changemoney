-- Create deposit_attempts table to track deposit transactions
CREATE TABLE IF NOT EXISTS deposit_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_number VARCHAR(20) NOT NULL,
  amount DECIMAL NOT NULL,
  currency VARCHAR(10) NOT NULL CHECK (currency IN ('USD', 'ZWG')),
  source_reference VARCHAR(255) UNIQUE NOT NULL,
  eco_cash_response JSONB,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_deposit_attempts_user_id ON deposit_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_deposit_attempts_source_reference ON deposit_attempts(source_reference);
CREATE INDEX IF NOT EXISTS idx_deposit_attempts_status ON deposit_attempts(status);
CREATE INDEX IF NOT EXISTS idx_deposit_attempts_created_at ON deposit_attempts(created_at);

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_deposit_attempts_updated_at 
    BEFORE UPDATE ON deposit_attempts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS (Row Level Security)
ALTER TABLE deposit_attempts ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to see only their own deposit attempts
CREATE POLICY "Users can view their own deposit attempts" ON deposit_attempts
    FOR SELECT USING (auth.uid() = user_id);

-- Create policy to allow users to insert their own deposit attempts
CREATE POLICY "Users can insert their own deposit attempts" ON deposit_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policy to allow users to update their own deposit attempts
CREATE POLICY "Users can update their own deposit attempts" ON deposit_attempts
    FOR UPDATE USING (auth.uid() = user_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON deposit_attempts TO authenticated;
