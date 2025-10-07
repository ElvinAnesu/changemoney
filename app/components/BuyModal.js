'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function BuyModal({ 
  isOpen, 
  onClose, 
  onSuccess, 
  listing = null 
}) {
  const [formData, setFormData] = useState({
    amount: ''
  });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [userBalance, setUserBalance] = useState({ usd: 0, zig: 0 });
  const [sellerProfile, setSellerProfile] = useState(null);

  useEffect(() => {
    if (isOpen && listing) {
      fetchUserBalance();
      fetchSellerProfile();
      setFormData({
        amount: ''
      });
      setShowConfirmation(false);
      setError('');
    }
  }, [isOpen, listing]);

  const fetchUserBalance = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('usd_balance, zig_usd')
        .eq('id', user.id)
        .single();

      if (profile) {
        setUserBalance({
          usd: parseFloat(profile.usd_balance || 0),
          zig: parseFloat(profile.zig_usd || 0)
        });
      }
    } catch (err) {
      console.error('Error fetching user balance:', err);
    }
  };

  const fetchSellerProfile = async () => {
    if (!listing?.createdby) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('firstname, lastname')
        .eq('id', listing.createdby)
        .single();

      if (profile) {
        setSellerProfile(profile);
      }
    } catch (err) {
      console.error('Error fetching seller profile:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setShowConfirmation(false);
  };

  const handleContinue = () => {
    if (!validateForm()) return;
    setShowConfirmation(true);
  };

  const handleBack = () => {
    setShowConfirmation(false);
  };

  const validateForm = () => {
    const amount = parseFloat(formData.amount);
    
    if (!formData.amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount.');
      return false;
    }

    if (amount < listing.min_amount) {
      setError(`Minimum order amount is ${listing.min_amount} ${listing.currency}.`);
      return false;
    }

    if (amount > listing.max_amount) {
      setError(`Maximum order amount is ${listing.max_amount} ${listing.currency}.`);
      return false;
    }

    if (amount > listing.amount) {
      setError(`Cannot exceed listing amount of ${listing.amount} ${listing.currency}.`);
      return false;
    }

    // Check if user has sufficient balance for the transaction
    const exchangeAmount = calculateExchangeAmount(amount);
    
    if (listing.type === 'BUY') {
      // User is selling to the lister: user gives ZIG, gets USD
      // Check if user has enough ZIG to sell
      if (exchangeAmount > userBalance.zig) {
        setError(`Insufficient ZIG balance. You need ${exchangeAmount.toFixed(2)} ZIG but only have ${userBalance.zig.toFixed(2)} ZIG.`);
        return false;
      }
    } else {
      // User is buying from the lister: user gives USD, gets ZIG
      // Check if user has enough USD to buy
      if (amount > userBalance.usd) {
        setError(`Insufficient USD balance. You need $${amount.toFixed(2)} but only have $${userBalance.usd.toFixed(2)}.`);
        return false;
      }
    }

    return true;
  };

  const calculateExchangeAmount = (amount) => {
    if (listing.type === 'BUY') {
      // If listing is BUY, user is selling to the lister (user gets USD, gives ZIG)
      return amount / listing.rate;
    } else {
      // If listing is SELL, user is buying from the lister (user gives USD, gets ZIG)
      return amount * listing.rate;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('User not authenticated.');
        return;
      }

      const amount = parseFloat(formData.amount);
      const exchangeAmount = calculateExchangeAmount(amount);

      // Create transaction record
      const { data: transaction, error: transactionError } = await supabase
        .from('transaction')
        .insert([{
          user_id: user.id,
          listing_id: listing.id,
          amount: amount,
          currency: listing.currency,
          status: 'pending'
        }])
        .select()
        .single();

      if (transactionError) throw transactionError;

      // Update balances using Supabase RPC or direct updates
      await updateBalances(user.id, listing.createdby, amount, exchangeAmount, listing);

      // Update transaction status to success
      const { error: updateError } = await supabase
        .from('transaction')
        .update({ status: 'success' })
        .eq('id', transaction.id);

      if (updateError) throw updateError;

      onSuccess('Transaction completed successfully!', transaction);
      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred during the transaction.');
    } finally {
      setIsLoading(false);
    }
  };

  const validateBalancesBeforeUpdate = async (buyerId, sellerId, amount, exchangeAmount, listing) => {
    console.log('Validating balances before update...');
    
    // Fetch current balances for both users
    const { data: buyerProfile, error: buyerError } = await supabase
      .from('profiles')
      .select('usd_balance, zig_usd')
      .eq('id', buyerId)
      .single();

    const { data: sellerProfile, error: sellerError } = await supabase
      .from('profiles')
      .select('usd_balance, zig_usd')
      .eq('id', sellerId)
      .single();

    if (buyerError || sellerError) {
      throw new Error(`Failed to fetch user profiles: ${buyerError?.message || sellerError?.message}`);
    }

    const buyerUsdBalance = parseFloat(buyerProfile.usd_balance || 0);
    const buyerZigBalance = parseFloat(buyerProfile.zig_usd || 0);
    const sellerUsdBalance = parseFloat(sellerProfile.usd_balance || 0);
    const sellerZigBalance = parseFloat(sellerProfile.zig_usd || 0);

    console.log('Current balances:', {
      buyer: { usd: buyerUsdBalance, zig: buyerZigBalance },
      seller: { usd: sellerUsdBalance, zig: sellerZigBalance }
    });

    // Validate based on transaction type
    if (listing.type === 'BUY') {
      // User is selling to the lister: user gives ZIG, gets USD
      // Check if buyer has enough ZIG
      if (exchangeAmount > buyerZigBalance) {
        throw new Error(`Insufficient ZIG balance. Buyer has ${buyerZigBalance} ZIG but needs ${exchangeAmount} ZIG.`);
      }
      // Check if seller has enough USD
      if (amount > sellerUsdBalance) {
        throw new Error(`Insufficient USD balance. Seller has $${sellerUsdBalance} USD but needs $${amount} USD.`);
      }
    } else {
      // User is buying from the lister: user gives USD, gets ZIG
      // Check if buyer has enough USD
      if (amount > buyerUsdBalance) {
        throw new Error(`Insufficient USD balance. Buyer has $${buyerUsdBalance} USD but needs $${amount} USD.`);
      }
      // Check if seller has enough ZIG
      if (exchangeAmount > sellerZigBalance) {
        throw new Error(`Insufficient ZIG balance. Seller has ${sellerZigBalance} ZIG but needs ${exchangeAmount} ZIG.`);
      }
    }

    console.log('Balance validation passed successfully');
  };

  const updateBalances = async (buyerId, sellerId, amount, exchangeAmount, listing) => {
    console.log('Updating balances:', { 
      buyerId, 
      sellerId, 
      amount, 
      exchangeAmount, 
      listingType: listing.type,
      listingData: listing,
      createdby: listing.createdby
    });
    
    if (!sellerId) {
      throw new Error(`Seller ID is missing. Listing createdby: ${listing.createdby}`);
    }
    
    // Validate balances before attempting updates
    await validateBalancesBeforeUpdate(buyerId, sellerId, amount, exchangeAmount, listing);
    
    try {
      if (listing.type === 'BUY') {
        // User is selling to the lister: user gives ZIG, gets USD
        console.log('SELL transaction: User gives ZIG, gets USD');
        
        // Update buyer (user) balance: decrease ZIG, increase USD
        const { error: buyerError } = await supabase.rpc('update_user_balance', {
          user_id: buyerId,
          usd_amount: amount,
          zig_amount: -exchangeAmount
        });
        
        if (buyerError) {
          console.error('Buyer balance update error:', buyerError);
          throw buyerError;
        }
        console.log('Buyer balance updated successfully');

        // Update seller (lister) balance: increase ZIG, decrease USD
        const { error: sellerError } = await supabase.rpc('update_user_balance', {
          user_id: sellerId,
          usd_amount: -amount,
          zig_amount: exchangeAmount
        });
        
        if (sellerError) {
          console.error('Seller balance update error:', sellerError);
          throw sellerError;
        }
        console.log('Seller balance updated successfully');
      } else {
        // User is buying from the lister: user gives USD, gets ZIG
        console.log('BUY transaction: User gives USD, gets ZIG');
        
        // Update buyer (user) balance: decrease USD, increase ZIG
        const { error: buyerError } = await supabase.rpc('update_user_balance', {
          user_id: buyerId,
          usd_amount: -amount,
          zig_amount: exchangeAmount
        });
        
        if (buyerError) {
          console.error('Buyer balance update error:', buyerError);
          throw buyerError;
        }
        console.log('Buyer balance updated successfully');

        // Update seller (lister) balance: increase USD, decrease ZIG
        const { error: sellerError } = await supabase.rpc('update_user_balance', {
          user_id: sellerId,
          usd_amount: amount,
          zig_amount: -exchangeAmount
        });
        
        if (sellerError) {
          console.error('Seller balance update error:', sellerError);
          throw sellerError;
        }
        console.log('Seller balance updated successfully');
      }
    } catch (error) {
      // If RPC doesn't exist, fall back to direct updates
      console.warn('RPC function failed, using direct updates:', error);
      
      try {
        if (listing.type === 'BUY') {
          // User is selling to the lister
          console.log('Direct update: SELL transaction');
          
          // Fetch current balances
          const { data: buyerProfile, error: buyerFetchError } = await supabase
            .from('profiles')
            .select('usd_balance, zig_usd')
            .eq('id', buyerId)
            .single();

          const { data: sellerProfile, error: sellerFetchError } = await supabase
            .from('profiles')
            .select('usd_balance, zig_usd')
            .eq('id', sellerId)
            .single();

          if (buyerFetchError || sellerFetchError) {
            throw new Error(`Failed to fetch profiles: ${buyerFetchError?.message || sellerFetchError?.message}`);
          }

          // Update buyer
          const { error: buyerUpdateError } = await supabase
            .from('profiles')
            .update({
              usd_balance: (buyerProfile.usd_balance || 0) + amount,
              zig_usd: (buyerProfile.zig_usd || 0) - exchangeAmount
            })
            .eq('id', buyerId);

          if (buyerUpdateError) {
            throw new Error(`Buyer update failed: ${buyerUpdateError.message}`);
          }

          // Update seller
          const { error: sellerUpdateError } = await supabase
            .from('profiles')
            .update({
              usd_balance: (sellerProfile.usd_balance || 0) - amount,
              zig_usd: (sellerProfile.zig_usd || 0) + exchangeAmount
            })
            .eq('id', sellerId);

          if (sellerUpdateError) {
            throw new Error(`Seller update failed: ${sellerUpdateError.message}`);
          }
          
          console.log('Direct updates completed successfully');
        } else {
          // User is buying from the lister
          console.log('Direct update: BUY transaction');
          
          // Fetch current balances
          const { data: buyerProfile, error: buyerFetchError } = await supabase
            .from('profiles')
            .select('usd_balance, zig_usd')
            .eq('id', buyerId)
            .single();

          const { data: sellerProfile, error: sellerFetchError } = await supabase
            .from('profiles')
            .select('usd_balance, zig_usd')
            .eq('id', sellerId)
            .single();

          if (buyerFetchError || sellerFetchError) {
            throw new Error(`Failed to fetch profiles: ${buyerFetchError?.message || sellerFetchError?.message}`);
          }

          // Update buyer
          const { error: buyerUpdateError } = await supabase
            .from('profiles')
            .update({
              usd_balance: (buyerProfile.usd_balance || 0) - amount,
              zig_usd: (buyerProfile.zig_usd || 0) + exchangeAmount
            })
            .eq('id', buyerId);

          if (buyerUpdateError) {
            throw new Error(`Buyer update failed: ${buyerUpdateError.message}`);
          }

          // Update seller
          const { error: sellerUpdateError } = await supabase
            .from('profiles')
            .update({
              usd_balance: (sellerProfile.usd_balance || 0) + amount,
              zig_usd: (sellerProfile.zig_usd || 0) - exchangeAmount
            })
            .eq('id', sellerId);

          if (sellerUpdateError) {
            throw new Error(`Seller update failed: ${sellerUpdateError.message}`);
          }
          
          console.log('Direct updates completed successfully');
        }
      } catch (directUpdateError) {
        console.error('Direct update also failed:', directUpdateError);
        throw new Error(`Balance update failed: ${directUpdateError.message}`);
      }
    }
  };

  if (!isOpen || !listing) return null;

  const exchangeAmount = formData.amount ? calculateExchangeAmount(parseFloat(formData.amount)) : 0;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-white/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200">
          <h2 className="text-lg lg:text-xl font-semibold text-gray-800">
            {listing.type === 'BUY' ? 'Sell Currency' : 'Buy Currency'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">

          {/* Amount */}
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
              Amount ({listing.currency}) *
            </label>
            <p className="text-xs text-gray-500 mb-1">
              Range: {listing.min_amount} - {listing.max_amount} {listing.currency}
            </p>
            {listing.currency && (
              <p className="text-xs text-gray-500 mb-1">
                Available: {listing.currency === 'USD' ? `$${userBalance.usd.toFixed(2)}` : `${userBalance.zig.toFixed(2)} ${listing.currency}`}
              </p>
            )}
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount || ''}
              onChange={handleChange}
              step="0.01"
              min={listing.min_amount}
              max={listing.max_amount}
              className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
              placeholder={`Enter amount`}
              required
            />
          </div>

          {/* Exchange Calculation */}
          {formData.amount && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-medium text-blue-800 mb-2">Exchange Calculation</h3>
              <div className="text-sm text-blue-700">
                <p>You will {listing.type === 'BUY' ? 'receive' : 'pay'}: <span className="font-bold">${parseFloat(formData.amount).toFixed(2)}</span></p>
                <p>You will {listing.type === 'BUY' ? 'pay' : 'receive'}: <span className="font-bold">{exchangeAmount.toFixed(2)} {listing.currency === 'USD' ? 'ZWG' : 'USD'}</span></p>
              </div>
            </div>
          )}


          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Confirmation Step */}
          {showConfirmation && formData.amount && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 mb-3">Confirm Transaction</h3>
              <div className="space-y-2 text-sm text-yellow-700">
                <p>You are about to exchange currencies at rate: <span className="font-bold">1 {listing.currency} = {listing.rate} {listing.currency === 'USD' ? 'ZWG' : 'USD'}</span></p>
                <p>You will receive: <span className="font-bold">{parseFloat(formData.amount).toFixed(2)} {listing.currency}</span></p>
                <p>You will pay: <span className="font-bold">{exchangeAmount.toFixed(2)} {listing.currency === 'USD' ? 'ZWG' : 'USD'}</span></p>
              </div>
              <p className="text-xs text-yellow-600 mt-3">Do you want to proceed with this exchange?</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 lg:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm lg:text-base"
            >
              Cancel
            </button>
            {!showConfirmation ? (
              <button
                type="button"
                onClick={handleContinue}
                disabled={!formData.amount}
                className="flex-1 bg-green-600 text-white px-4 py-2.5 lg:py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
              >
                Continue
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 px-4 py-2.5 lg:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm lg:text-base"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 bg-green-600 text-white px-4 py-2.5 lg:py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
                >
                  {isLoading ? 'Processing...' : 'Confirm'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
