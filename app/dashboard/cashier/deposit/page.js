'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../../components/DashboardLayout';
import { supabase } from '../../../lib/supabase';

export default function DepositPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    phoneNumber: '',
    currency: 'USD',
    amount: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [transactionStatus, setTransactionStatus] = useState('pending'); // 'pending', 'completed', 'failed'
  const [lookupInterval, setLookupInterval] = useState(null);
  const [currentTransaction, setCurrentTransaction] = useState(null);
  const countdownRef = useRef(null);
  const lookupIntervalRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(''); // Clear error when user types
  };

  const validateForm = () => {
    if (!formData.phoneNumber.trim()) {
      setError('Please enter your EcoCash phone number.');
      return false;
    }

    // Phone number validation (263xxxxxxxxx format)
    const phoneRegex = /^263[7-9]\d{8}$/;
    if (!phoneRegex.test(formData.phoneNumber.replace(/\s/g, ''))) {
      setError('Please enter a valid phone number in format 263xxxxxxxxx (e.g., 263771234567).');
      return false;
    }

    if (!formData.amount || isNaN(parseFloat(formData.amount)) || parseFloat(formData.amount) <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return false;
    }

    const amount = parseFloat(formData.amount);
    if (amount < 10) {
      setError('Minimum deposit amount is 10 USD or 10 ZWG.');
      return false;
    }

    if (amount > 100) {
      setError('Maximum deposit amount is 100 USD or 100 ZWG.');
      return false;
    }

    return true;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError('');

    try {
      // Get current user session
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        throw new Error('Please log in to make a deposit');
      }

      // Call the deposit API
      const response = await fetch('/api/cashier/deposit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: formData.phoneNumber,
          currency: formData.currency,
          amount: parseFloat(formData.amount),
          userId: session.user.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process deposit');
      }

      // Show payment modal with countdown
      setShowPaymentModal(true);
      setCountdown(120);
      setTransactionStatus('pending');
      setCurrentTransaction(data);
      
      // Start countdown timer
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            if (transactionStatus === 'pending') {
              setTransactionStatus('failed');
            }
            return 120;
          }
          return prev - 1;
        });
      }, 1000);
      
      countdownRef.current = timer;
      
      // Start periodic lookup after 20 seconds
      setTimeout(() => {
        startPeriodicLookup(data.sourceReference);
      }, 20000);
      
      // Reset form
      setFormData({
        phoneNumber: '',
        currency: 'USD',
        amount: ''
      });
      
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }; 

  const startPeriodicLookup = (sourceReference) => {
    const interval = setInterval(async () => {
      try {
        await lookupTransaction(sourceReference);
      } catch (error) {
        console.error('Lookup error:', error);
      }
    }, 10000); // Every 10 seconds
    
    lookupIntervalRef.current = interval;
  };

  const lookupTransaction = async (sourceReference) => {
    try {
      const lookupResponse = await fetch('/api/cashier/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sourceReference: sourceReference,
          sourceMobileNumber: formData.phoneNumber
        })
      });

      const lookupData = await lookupResponse.json();

      if (!lookupResponse.ok) {
        throw new Error(lookupData.error || 'Failed to lookup deposit');
      }

      // Check if transaction is completed
      if (lookupData.data && lookupData.data.status === 'SUCCESS') {
        setTransactionStatus('completed');
        clearInterval(countdownRef.current);
        clearInterval(lookupIntervalRef.current);
      }

      return lookupData;
    } catch (error) {
      console.error('Lookup transaction error:', error);
      throw error;
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleCloseModal = () => {
    setShowPaymentModal(false);
    setCountdown(120);
    setTransactionStatus('pending');
    setCurrentTransaction(null);
    
    // Clear any running intervals
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    if (lookupIntervalRef.current) {
      clearInterval(lookupIntervalRef.current);
    }
  };

  // Cleanup intervals on component unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
      if (lookupIntervalRef.current) {
        clearInterval(lookupIntervalRef.current);
      }
    };
  }, []);

  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <div className="flex items-center">
              <button
                onClick={handleBack}
                className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Make Deposit</h1>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-4 lg:p-6">
            <div className="max-w-md mx-auto">
              {/* Current Balance */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Balance</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-500">USD Balance</p>
                    <p className="text-xl font-bold text-green-600">${profile?.usd_balance || '0.00'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-500">ZIG Balance</p>
                    <p className="text-xl font-bold text-blue-600">{profile?.zig_usd || '0.00'}</p>
                  </div>
                </div>
              </div>

              {/* Deposit Form */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Deposit Details</h2>
                
                <form onSubmit={handlePay} className="space-y-6">
                  {/* Phone Number */}
                  <div>
                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                      EcoCash Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="phoneNumber"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      placeholder="263771234567"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter your phone number in format 263xxxxxxxxx
                    </p>
                  </div>

                  {/* Currency */}
                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
                      Currency *
                    </label>
                    <select
                      id="currency"
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white"
                      required
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="ZWG">ZWG - Zimbabwe Gold</option>
                    </select>
                  </div>

                  {/* Amount */}
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                      Amount *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">
                          {formData.currency === 'USD' ? '$' : 'ZWG '}
                        </span>
                      </div>
                      <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        step="0.01"
                        min="10"
                        max="100"
                        placeholder="0.00"
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum: {formData.currency === 'USD' ? '$10' : '10 ZWG'}, Maximum: {formData.currency === 'USD' ? '$100' : '100 ZWG'}
                    </p>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-red-600 text-sm">{error}</p>
                    </div>
                  )}

                  {/* Pay Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {isLoading ? 'Processing...' : 'Pay with EcoCash'}
                  </button>
                </form>

                {/* Information */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-sm font-medium text-blue-900 mb-2">Important Notes</h3>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• Ensure your EcoCash account has sufficient funds</li>
                    <li>• You will receive a USSD prompt on your phone</li>
                    <li>• Complete the payment to credit your account</li>
                    <li>• Funds will be available immediately after payment</li>
                  </ul>
                </div>
              </div>
            </div>
          </main>

          {/* Payment Modal */}
          {showPaymentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              {/* Blurry Background */}
              <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
              
              {/* Modal Content */}
              <div className="relative bg-white rounded-lg shadow-xl p-8 max-w-md mx-4 text-center">
                {/* Close Button */}
                <button
                  onClick={handleCloseModal}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                {/* Icon */}
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                  <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {transactionStatus === 'completed' ? 'Deposit Successful!' : 
                   transactionStatus === 'failed' ? 'Transaction Failed' : 
                   'Check Your Phone'}
                </h3>

                {/* Message */}
                <p className="text-gray-600 mb-6">
                  {transactionStatus === 'completed' ? 'Your deposit has been successfully processed and your account has been credited.' :
                   transactionStatus === 'failed' ? 'The transaction was not completed within the time limit. Please try again.' :
                   'Please check your mobile phone and enter your EcoCash PIN to complete the payment.'}
                </p>

                {/* Countdown Timer - only show if not completed */}
                {transactionStatus !== 'completed' && (
                  <div className="mb-6">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      {countdown}s
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${(countdown / 60) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Instructions - only show if pending */}
                {transactionStatus === 'pending' && (
                  <div className="text-sm text-gray-500 space-y-1">
                    <p>• Look for the EcoCash USSD prompt on your phone</p>
                    <p>• Enter your PIN when prompted</p>
                    <p>• Transaction will be processed automatically</p>
                  </div>
                )}

                {/* Success/Error Actions */}
                {transactionStatus === 'completed' && (
                  <div className="mt-6">
                    <button
                      onClick={handleCloseModal}
                      className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Continue
                    </button>
                  </div>
                )}

                {transactionStatus === 'failed' && (
                  <div className="mt-6">
                    <button
                      onClick={handleCloseModal}
                      className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
