'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import AdListingModal from '../../components/AdListingModal';
import BuyModal from '../../components/BuyModal';
import ConfirmModal from '../../components/ConfirmModal';
import { supabase } from '../../lib/supabase';

export default function ExchangePage() {
  const [listings, setListings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'BUY', 'SELL'
  const [filterCurrency, setFilterCurrency] = useState('ALL'); // 'ALL', 'USD', 'ZWG'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchListings();
  }, [filterType, filterCurrency]);

  const fetchListings = async () => {
    setIsLoading(true);
    setError('');
    try {
      let query = supabase
        .from('ad_listings')
        .select(`
          id,
          created_at,
          is_active,
          amount,
          currency,
          type,
          rate,
          min_amount,
          max_amount,
          createdby,
          profiles (
            firstname,
            lastname
          )
        `)
        .eq('is_active', true);

      if (filterType !== 'ALL') {
        query = query.eq('type', filterType);
      }
      if (filterCurrency !== 'ALL') {
        query = query.eq('currency', filterCurrency);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setListings(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch listings.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateListing = () => {
    setModalMode('create');
    setSelectedListing(null);
    setIsModalOpen(true);
  };

  const handleEditListing = (listing) => {
    setModalMode('edit');
    setSelectedListing(listing);
    setIsModalOpen(true);
  };

  const handleDeleteListing = (listing) => {
    setSelectedListing(listing);
    setIsConfirmModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedListing) return;

    try {
      const { error } = await supabase
        .from('ad_listings')
        .update({ is_active: false })
        .eq('id', selectedListing.id);

      if (error) throw error;

      setSuccessMessage('Listing deleted successfully!');
      fetchListings();
      setIsConfirmModalOpen(false);
      setSelectedListing(null);
    } catch (err) {
      setError(err.message || 'Failed to delete listing.');
    }
  };

  const handleModalSuccess = (message, data) => {
    setSuccessMessage(message);
    fetchListings();
    setIsModalOpen(false);
    setSelectedListing(null);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedListing(null);
    setError('');
  };

  const handleConfirmModalClose = () => {
    setIsConfirmModalOpen(false);
    setSelectedListing(null);
  };

  const handleBuyModalClose = () => {
    setIsBuyModalOpen(false);
    setSelectedListing(null);
    setError('');
  };

  const handleBuyModalSuccess = (message, data) => {
    setSuccessMessage(message);
    fetchListings();
    setIsBuyModalOpen(false);
    setSelectedListing(null);
  };

  const handleBuyListing = (listing) => {
    setSelectedListing(listing);
    setIsBuyModalOpen(true);
  };

  return (
    <DashboardLayout>
      {({ user, profile }) => (
        <>
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
              <h1 className="text-xl lg:text-2xl font-bold text-gray-800">Exchange</h1>
              <button 
                onClick={handleCreateListing}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm lg:text-base"
              >
                Create Listing
              </button>
            </div>
          </header>

          {/* Filters */}
          <div className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Type</label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="ALL">All Types</option>
                  <option value="BUY">Buy</option>
                  <option value="SELL">Sell</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Currency</label>
                <select
                  value={filterCurrency}
                  onChange={(e) => setFilterCurrency(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="ALL">All Currencies</option>
                  <option value="USD">USD</option>
                  <option value="ZWG">ZWG</option>
                </select>
              </div>
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 mx-4 lg:mx-6 mt-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm">{successMessage}</span>
                <button
                  onClick={() => setSuccessMessage('')}
                  className="text-green-500 hover:text-green-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 p-4 lg:p-6">
            <div className="max-w-6xl mx-auto">
              {isLoading && (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-xl">C</span>
                  </div>
                  <p className="text-gray-600">Loading listings...</p>
                </div>
              )}

              {error && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading listings</h3>
                  <p className="text-gray-500">{error}</p>
                </div>
              )}

              {!isLoading && !error && listings.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No listings found</h3>
                  <p className="text-gray-500">No active listings match your current filters.</p>
                </div>
              )}

              {!isLoading && !error && listings.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                  {listings.map((listing) => (
                    <div key={listing.id} className="bg-white rounded-lg shadow-sm p-4 lg:p-6 border border-gray-100">
                      <div className="flex items-center justify-between mb-3 lg:mb-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          listing.type === 'BUY' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {listing.type}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(listing.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="mb-3 lg:mb-4">
                        <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-1 lg:mb-2">
                          {listing.amount} {listing.currency}
                        </h3>
                        <p className="text-sm lg:text-base text-gray-600 mb-1">
                          Listed by: {listing.profiles?.firstname} {listing.profiles?.lastname}
                        </p>
                        <p className="text-xs lg:text-sm text-gray-500 mb-1">
                          Rate: 1 USD = {listing.rate} ZIG
                        </p>
                        <p className="text-xs text-gray-500">
                          Order range: {listing.min_amount} - {listing.max_amount} {listing.currency}
                        </p>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex space-x-2">
                          {/* Show edit/delete buttons only for user's own listings */}
                          {user && listing.createdby === user.id && (
                            <>
                              <button
                                onClick={() => handleEditListing(listing)}
                                className="text-blue-600 hover:text-blue-800 text-xs lg:text-sm"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteListing(listing)}
                                className="text-red-600 hover:text-red-800 text-xs lg:text-sm"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                        <button 
                          onClick={() => handleBuyListing(listing)}
                          className="bg-green-600 text-white px-3 lg:px-4 py-1.5 lg:py-2 rounded-lg text-xs lg:text-sm hover:bg-green-700 transition-colors"
                        >
                          {listing.type === 'BUY' ? 'Sell to' : 'Buy from'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
          {/* Modals */}
          <AdListingModal
            isOpen={isModalOpen}
            onClose={handleModalClose}
            onSuccess={handleModalSuccess}
            mode={modalMode}
            listing={selectedListing}
          />

          <BuyModal
            isOpen={isBuyModalOpen}
            onClose={handleBuyModalClose}
            onSuccess={handleBuyModalSuccess}
            listing={selectedListing}
          />

          <ConfirmModal
            isOpen={isConfirmModalOpen}
            onClose={handleConfirmModalClose}
            onConfirm={confirmDelete}
            title="Delete Listing"
            message="Are you sure you want to delete this listing? This action cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            isDestructive={true}
          />
        </>
      )}
    </DashboardLayout>
  );
}