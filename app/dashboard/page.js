'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../components/DashboardLayout';
import { supabase } from '../lib/supabase';

export default function DashboardPage() {
  const router = useRouter();
  const [transactionStats, setTransactionStats] = useState({
    totalUsdVolume: 0,
    totalZigVolume: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTransactionStats();
  }, []);

  const fetchTransactionStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch user's successful transactions and calculate totals
      const { data: transactions, error } = await supabase
        .from('transaction')
        .select(`
          id,
          amount,
          currency,
          ad_listings (
            type,
            rate
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'success');

      if (error) {
        console.error('Error fetching transactions:', error);
        return;
      }

      let totalUsdVolume = 0;
      let totalZigVolume = 0;

      transactions.forEach(transaction => {
        const listing = transaction.ad_listings;
        if (!listing) return;

        const amount = parseFloat(transaction.amount);
        const rate = parseFloat(listing.rate);

        if (transaction.currency === 'USD') {
          totalUsdVolume += amount;
          
          // Calculate ZIG volume based on transaction type
          if (listing.type === 'BUY') {
            // User was selling to lister: user gave ZIG, got USD
            totalZigVolume += amount / rate;
          } else {
            // User was buying from lister: user gave USD, got ZIG
            totalZigVolume += amount * rate;
          }
        } else {
          // Transaction in ZIG currency
          totalZigVolume += amount;
          
          // Calculate USD volume
          if (listing.type === 'BUY') {
            // User was selling to lister: user gave ZIG, got USD
            totalUsdVolume += amount * rate;
          } else {
            // User was buying from lister: user gave USD, got ZIG
            totalUsdVolume += amount / rate;
          }
        }
      });

      setTransactionStats({
        totalUsdVolume,
        totalZigVolume
      });
    } catch (error) {
      console.error('Error calculating transaction stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrowseListings = () => {
    router.push('/dashboard/exchange');
  };

  const handleCreateListing = () => {
    router.push('/dashboard/exchange');
  };

  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Dashboard</h1>
          </header>

          {/* Dashboard Content */}
          <main className="flex-1 p-4 lg:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Balance Cards */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">USD Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${profile?.usd_balance || '0.00'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Zig Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {profile?.zig_usd || '0.00'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Zig Volume</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {isLoading ? '...' : transactionStats.totalZigVolume.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total USD Volume</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {isLoading ? '...' : `$${transactionStats.totalUsdVolume.toFixed(2)}`}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

        {/* Welcome Message */}
        <div className="mt-6 lg:mt-8 bg-white rounded-lg shadow-sm p-4 lg:p-6">
          <h2 className="text-lg lg:text-xl font-semibold text-gray-800 mb-2">
            Welcome back! 👋
          </h2>
          <p className="text-gray-600 text-sm lg:text-base">
            Ready to exchange currencies? Browse available listings or create your own to start trading.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <button 
              onClick={handleBrowseListings}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm lg:text-base"
            >
              Browse Listings
            </button>
            <button 
              onClick={handleCreateListing}
              className="border border-green-600 text-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors text-sm lg:text-base"
            >
              Create Listing
            </button>
          </div>
          </div>
        </main>
        </>
      )}
    </DashboardLayout>
  );
}
