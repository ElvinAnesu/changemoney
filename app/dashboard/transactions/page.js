'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { auth, supabase } from '../../lib/supabase';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL'); // 'ALL', 'pending', 'success', 'failed'

  useEffect(() => {
    fetchTransactions();
  }, [filterStatus]);

  const fetchTransactions = async () => {
    setIsLoading(true);
    setError('');
    try {
      const { user, error: userError } = await auth.getCurrentUser();
      if (userError || !user) {
        setError('User not authenticated.');
        setIsLoading(false);
        return;
      }

      let query = supabase
        .from('transaction')
        .select(`
          id,
          created_at,
          status,
          listing_id,
          ad_listings (
            amount,
            currency,
            type
          )
        `)
        .eq('user_id', user.id);

      if (filterStatus !== 'ALL') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setTransactions(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch transactions.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Transactions</h1>
          </header>

          {/* Filters */}
          <div className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="ALL">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 p-4 lg:p-6">
            <div className="max-w-6xl mx-auto">
              {isLoading && (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-xl">C</span>
                  </div>
                  <p className="text-gray-600">Loading transactions...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading transactions</h3>
                  <p className="text-gray-500">{error}</p>
                </div>
              )}

              {!isLoading && !error && transactions.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                  <p className="text-gray-500">You haven&apos;t made any transactions yet.</p>
                </div>
              )}

              {!isLoading && !error && transactions.length > 0 && (
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="bg-white rounded-lg shadow-sm p-4 lg:p-6 border border-gray-100">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 lg:mb-4 space-y-3 sm:space-y-0">
                        <div className="flex items-center space-x-3 lg:space-x-4">
                          <div className="w-10 h-10 lg:w-12 lg:h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 lg:w-6 lg:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-base lg:text-lg font-semibold text-gray-900">
                              {transaction.ad_listings?.amount} {transaction.ad_listings?.currency}
                            </h3>
                            <p className="text-xs lg:text-sm text-gray-500">
                              {transaction.ad_listings?.type} transaction
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 text-xs lg:text-sm">
                        <div>
                          <p className="text-gray-500 mb-1">Transaction ID</p>
                          <p className="font-medium text-gray-900 font-mono">{transaction.id.slice(0, 8)}...</p>
                        </div>
                        <div>
                          <p className="text-gray-500 mb-1">Listing ID</p>
                          <p className="font-medium text-gray-900 font-mono">{transaction.listing_id.slice(0, 8)}...</p>
                        </div>
                        <div>
                          <p className="text-gray-500 mb-1">Date</p>
                          <p className="font-medium text-gray-900">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </>
      )}
    </DashboardLayout>
  );
}