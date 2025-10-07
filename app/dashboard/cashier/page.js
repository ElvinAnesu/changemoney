'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';

export default function CashierPage() {
  const router = useRouter();

  const handleDeposit = () => {
    router.push('/dashboard/cashier/deposit');
  };

  const handleWithdraw = () => {
    // TODO: Implement withdraw functionality  
    console.log('Withdraw functionality will be implemented soon');
  };

  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Cashier</h1>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-4 lg:p-6">
            {/* Current Balances */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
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
                    <p className="text-sm font-medium text-gray-500">ZIG Balance</p>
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
            </div>

            {/* Cashier Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Deposit Card */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Deposit Funds</h3>
                    <p className="text-sm text-gray-500">Add money to your account</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-6">
                  Deposit USD or ZIG to your account to start trading on the exchange platform.
                </p>
                <button
                  onClick={handleDeposit}
                  className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Make Deposit
                </button>
              </div>

              {/* Withdraw Card */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4m16 0l-4-4m4 4l-4 4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Withdraw Funds</h3>
                    <p className="text-sm text-gray-500">Transfer money from your account</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-6">
                  Withdraw your USD or ZIG to your external wallet or bank account.
                </p>
                <button
                  onClick={handleWithdraw}
                  className="w-full bg-orange-600 text-white px-4 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
                >
                  Make Withdrawal
                </button>
              </div>
            </div>

            {/* Information Section */}
            <div className="mt-8 bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">Important Information</h3>
              <div className="space-y-2 text-sm text-blue-800">
                <p>• All deposits and withdrawals are processed securely</p>
                <p>• Processing times may vary depending on the payment method</p>
                <p>• Minimum withdrawal amounts may apply</p>
                <p>• Contact support if you encounter any issues</p>
              </div>
            </div>
          </main>
        </>
      )}
    </DashboardLayout>
  );
}
