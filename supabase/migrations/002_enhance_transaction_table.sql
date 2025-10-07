-- Enhance the transaction table with additional fields for better tracking
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS amount DECIMAL NOT NULL DEFAULT 0;
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS exchange_amount DECIMAL NOT NULL DEFAULT 0;
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'USD';
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS exchange_currency VARCHAR(10) NOT NULL DEFAULT 'ZWG';
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS rate DECIMAL NOT NULL DEFAULT 1;
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'bank_transfer';
ALTER TABLE transaction ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transaction_user_id ON transaction(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_listing_id ON transaction(listing_id);
CREATE INDEX IF NOT EXISTS idx_transaction_status ON transaction(status);
CREATE INDEX IF NOT EXISTS idx_transaction_created_at ON transaction(created_at);

-- Create trigger to automatically update updated_at for transactions
CREATE TRIGGER update_transaction_updated_at 
    BEFORE UPDATE ON transaction 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add foreign key constraints if they don't exist
ALTER TABLE transaction ADD CONSTRAINT IF NOT EXISTS fk_transaction_user_id 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
    
ALTER TABLE transaction ADD CONSTRAINT IF NOT EXISTS fk_transaction_listing_id 
    FOREIGN KEY (listing_id) REFERENCES ad_listings(id) ON DELETE CASCADE;

-- Add check constraints for status values
ALTER TABLE transaction ADD CONSTRAINT IF NOT EXISTS check_transaction_status 
    CHECK (status IN ('pending', 'success', 'failed', 'cancelled'));
