'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AdListingModal({ 
  isOpen, 
  onClose, 
  onSuccess, 
  mode = 'create', // 'create' or 'edit'
  listing = null // existing listing data for edit mode
}) {
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'USD',
    type: 'BUY',
    rate: '',
    min_amount: '',
    max_amount: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [userBalance, setUserBalance] = useState({ usd: 0, zig: 0 });

  useEffect(() => {
    if (isOpen) {
      fetchUserBalance();
      if (mode === 'edit' && listing) {
        setFormData({
          amount: listing.amount?.toString() || '',
          currency: listing.currency || 'USD',
          type: listing.type || 'BUY',
          rate: listing.rate?.toString() || '',
          min_amount: listing.min_amount?.toString() || '',
          max_amount: listing.max_amount?.toString() || ''
        });
      } else {
        setFormData({
          amount: '',
          currency: 'USD',
          type: 'BUY',
          rate: '',
          min_amount: '',
          max_amount: ''
        });
      }
      setError('');
    }
  }, [isOpen, mode, listing]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user types
  };

  const validateForm = () => {
    const amount = parseFloat(formData.amount);
    const rate = parseFloat(formData.rate);
    const minAmount = parseFloat(formData.min_amount);
    const maxAmount = parseFloat(formData.max_amount);
    
    if (!formData.amount || isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount.');
      return false;
    }

    if (amount < 5) {
      setError('Minimum amount is $5.');
      return false;
    }

    if (amount > 100) {
      setError('Maximum amount is $100.');
      return false;
    }

    if (!formData.rate || isNaN(rate) || rate <= 0) {
      setError('Please enter a valid exchange rate (must be greater than 0).');
      return false;
    }

    if (!formData.min_amount || isNaN(minAmount) || minAmount <= 0) {
      setError('Please enter a valid minimum order amount.');
      return false;
    }

    if (!formData.max_amount || isNaN(maxAmount) || maxAmount <= 0) {
      setError('Please enter a valid maximum order amount.');
      return false;
    }

    if (minAmount >= maxAmount) {
      setError('Minimum order amount must be less than maximum order amount.');
      return false;
    }

    if (minAmount > amount) {
      setError('Minimum order amount cannot be greater than the total ad amount.');
      return false;
    }

    if (maxAmount > amount) {
      setError('Maximum order amount cannot be greater than the total ad amount.');
      return false;
    }

    // Check if user has sufficient balance
    const requiredBalance = formData.currency === 'USD' ? userBalance.usd : userBalance.zig;
    if (amount > requiredBalance) {
      setError(`Insufficient ${formData.currency} balance. Available: ${formData.currency === 'USD' ? '$' : ''}${requiredBalance.toFixed(2)}`);
      return false;
    }

    return true;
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

      const listingData = {
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        type: formData.type,
        rate: parseFloat(formData.rate),
        min_amount: parseFloat(formData.min_amount),
        max_amount: parseFloat(formData.max_amount),
        createdby: user.id,
        is_active: true
      };

      if (mode === 'create') {
        const { data, error } = await supabase
          .from('ad_listings')
          .insert([listingData])
          .select()
          .single();

        if (error) throw error;
        
        onSuccess('Listing created successfully!', data);
      } else if (mode === 'edit' && listing) {
        const { data, error } = await supabase
          .from('ad_listings')
          .update(listingData)
          .eq('id', listing.id)
          .select()
          .single();

        if (error) throw error;
        
        onSuccess('Listing updated successfully!', data);
      }

      onClose();
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-white/20">
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200">
          <h2 className="text-lg lg:text-xl font-semibold text-gray-800">
            {mode === 'create' ? 'Create New Listing' : 'Edit Listing'}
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
        <form onSubmit={handleSubmit} className="p-4 lg:p-6 space-y-4 lg:space-y-6">
          {/* Currency */}
          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
              Currency *
            </label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
              required
            >
              <option value="USD">USD</option>
              <option value="ZWG">ZWG</option>
            </select>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
              Amount *
            </label>
            {formData.currency && (
              <p className="text-xs text-gray-500 mb-1">
                Available: {formData.currency === 'USD' ? `$${userBalance.usd.toFixed(2)}` : `${userBalance.zig.toFixed(2)} ZIG`}
              </p>
            )}
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount || ''}
              onChange={handleChange}
              step="0.01"
              min="5"
              max="100"
              className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
              placeholder="Enter amount (5-100)"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Min: $5, Max: $100
            </p>
          </div>

          {/* Exchange Rate */}
          <div>
            <label htmlFor="rate" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
              Exchange Rate (USD:ZIG) *
            </label>
            <input
              type="number"
              id="rate"
              name="rate"
              value={formData.rate || ''}
              onChange={handleChange}
              step="0.01"
              min="0.01"
              className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
              placeholder="Enter exchange rate (e.g., 1.25)"
              required
            />
            {formData.rate && parseFloat(formData.rate) > 0 ? (
              <p className="text-xs text-gray-500 mt-1">
                1 USD = {formData.rate} ZIG
              </p>
            ) : (
              <p className="text-xs text-gray-500 mt-1">
                Enter a valid exchange rate
              </p>
            )}
          </div>

          {/* Min/Max Order Amounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="min_amount" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
                Min Order Amount *
              </label>
              <input
                type="number"
                id="min_amount"
                name="min_amount"
                value={formData.min_amount || ''}
                onChange={handleChange}
                step="0.01"
                min="0.01"
                max={formData.amount || undefined}
                className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
                placeholder="Min order"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum per transaction
              </p>
            </div>
            <div>
              <label htmlFor="max_amount" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
                Max Order Amount *
              </label>
              <input
                type="number"
                id="max_amount"
                name="max_amount"
                value={formData.max_amount || ''}
                onChange={handleChange}
                step="0.01"
                min="0.01"
                max={formData.amount || undefined}
                className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
                placeholder="Max order"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum per transaction
              </p>
            </div>
          </div>

          {/* Type */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1 lg:mb-2">
              Type *
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 lg:px-4 py-2.5 lg:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900"
              required
            >
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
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
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-green-600 text-white px-4 py-2.5 lg:py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm lg:text-base"
            >
              {isLoading ? 'Saving...' : (mode === 'create' ? 'Create Listing' : 'Update Listing')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
