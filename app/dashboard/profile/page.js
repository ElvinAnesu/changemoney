'use client';

import DashboardLayout from '../../components/DashboardLayout';

export default function ProfilePage() {
  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Profile</h1>
          </header>

          {/* Profile Content */}
          <main className="flex-1 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6 mb-4 lg:mb-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
              <div className="w-16 h-16 lg:w-20 lg:h-20 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold text-xl lg:text-2xl">
                  {profile?.firstname?.[0]}{profile?.lastname?.[0]}
                </span>
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-800">
                  {profile?.firstname} {profile?.lastname}
                </h2>
                <p className="text-gray-600 text-sm lg:text-base">
                  {user?.email}
                </p>
                <p className="text-xs lg:text-sm text-gray-500">
                  Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {/* Personal Information */}
            <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6">
              <h3 className="text-base lg:text-lg font-semibold text-gray-800 mb-3 lg:mb-4">Personal Information</h3>
              <div className="space-y-3 lg:space-y-4">
                <div>
                  <label className="block text-xs lg:text-sm font-medium text-gray-500">First Name</label>
                  <p className="text-sm lg:text-base text-gray-900">{profile?.firstname || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs lg:text-sm font-medium text-gray-500">Last Name</label>
                  <p className="text-sm lg:text-base text-gray-900">{profile?.lastname || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs lg:text-sm font-medium text-gray-500">Email</label>
                  <p className="text-sm lg:text-base text-gray-900">{user?.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-xs lg:text-sm font-medium text-gray-500">User ID</label>
                  <p className="text-xs lg:text-sm text-gray-900 font-mono">{profile?.id || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Account Balances */}
            <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6">
              <h3 className="text-base lg:text-lg font-semibold text-gray-800 mb-3 lg:mb-4">Account Balances</h3>
              <div className="space-y-3 lg:space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div>
                    <p className="text-xs lg:text-sm font-medium text-gray-500">USD Balance</p>
                    <p className="text-lg lg:text-xl font-bold text-green-600">
                      ${profile?.usd_balance || '0.00'}
                    </p>
                  </div>
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 lg:w-5 lg:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-xs lg:text-sm font-medium text-gray-500">Zig Balance</p>
                    <p className="text-lg lg:text-xl font-bold text-blue-600">
                      {profile?.zig_usd || '0.00'}
                    </p>
                  </div>
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 lg:w-5 lg:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Statistics */}
          <div className="mt-4 lg:mt-6 bg-white rounded-lg shadow-sm p-4 lg:p-6">
            <h3 className="text-base lg:text-lg font-semibold text-gray-800 mb-3 lg:mb-4">Account Statistics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
              <div className="text-center p-3 lg:p-4 bg-gray-50 rounded-lg">
                <p className="text-lg lg:text-2xl font-bold text-gray-800">0</p>
                <p className="text-xs lg:text-sm text-gray-500">Total Transactions</p>
              </div>
              <div className="text-center p-3 lg:p-4 bg-gray-50 rounded-lg">
                <p className="text-lg lg:text-2xl font-bold text-gray-800">0</p>
                <p className="text-xs lg:text-sm text-gray-500">Active Listings</p>
              </div>
              <div className="text-center p-3 lg:p-4 bg-gray-50 rounded-lg">
                <p className="text-lg lg:text-2xl font-bold text-gray-800">0</p>
                <p className="text-xs lg:text-sm text-gray-500">Completed Trades</p>
              </div>
            </div>
          </div>
          </div>
        </main>
        </>
      )}
    </DashboardLayout>
  );
}
