-- Create a function to safely update user balances
CREATE OR REPLACE FUNCTION update_user_balance(
  user_id UUID,
  usd_amount DECIMAL,
  zig_amount DECIMAL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update the user's balance atomically
  UPDATE profiles 
  SET 
    usd_balance = GREATEST(0, usd_balance + usd_amount),
    zig_usd = GREATEST(0, zig_usd + zig_amount),
    updated_at = NOW()
  WHERE id = user_id;
  
  -- Check if the update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found with id: %', user_id;
  END IF;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_balance(UUID, DECIMAL, DECIMAL) TO authenticated;

-- Create an index on profiles for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_balance ON profiles(id, usd_balance, zig_usd);

-- Add updated_at column if it doesn't exist
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at 
    BEFORE UPDATE ON profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
