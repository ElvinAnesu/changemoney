export default function AuthLayout({ children, title, subtitle, formType = 'signup' }) {
  return (
    <div className="auth-container flex flex-col lg:flex-row">
      {/* Left Section - Form */}
      <div className="w-full lg:w-[45%] bg-white flex flex-col justify-center items-center px-6 sm:px-8 lg:px-12 py-8 lg:py-0 fade-in-up">
        <div className="w-full max-w-md">
          {/* Branding */}
          <div className="flex items-center mb-6 lg:mb-8">
            <div className="w-8 h-8 bg-green-600 rounded flex items-center justify-center mr-3">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="text-gray-400 text-lg font-medium">changemoney</span>
          </div>

          {/* Icon */}
          <div className="flex justify-center mb-4 lg:mb-6">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl lg:text-2xl">C</span>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-6 lg:mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-2">{title}</h1>
            <p className="text-gray-500 text-sm lg:text-base">{subtitle}</p>
          </div>

          {/* Form Content */}
          {children}
        </div>
      </div>

      {/* Right Section - Promotional */}
      <div className="w-full lg:w-[55%] gradient-bg relative overflow-hidden min-h-[50vh] lg:min-h-screen">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-green-700/20"></div>
        
        <div className="relative z-10 h-full flex flex-col justify-center items-center px-6 sm:px-8 lg:px-12 py-8 lg:py-0">
          {/* Main Content */}
          <div className="text-center mb-8 lg:mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-white leading-tight mb-4">
              Fast, Safe and Reliable
              <br />
              Currency Conversion
            </h2>
            <p className="text-green-100 text-base lg:text-lg">
              Exchange currencies with confidence
            </p>
          </div>

          {/* Cards Section */}
          <div className="flex items-end space-x-2 sm:space-x-4">
            {/* Sidebar Card - Hidden on mobile */}
            <div className="hidden sm:block bg-white rounded-lg p-3 lg:p-4 w-12 lg:w-16 h-60 lg:h-80 flex flex-col items-center justify-between">
              <div className="space-y-3 lg:space-y-4">
                <div className="w-4 h-4 lg:w-6 lg:h-6 bg-gray-300 rounded"></div>
                <div className="w-4 h-4 lg:w-6 lg:h-6 bg-gray-300 rounded"></div>
                <div className="w-4 h-4 lg:w-6 lg:h-6 bg-gray-300 rounded"></div>
                <div className="w-4 h-4 lg:w-6 lg:h-6 bg-gray-300 rounded"></div>
              </div>
              <div className="w-4 h-4 lg:w-6 lg:h-6 bg-green-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-xs">C</span>
              </div>
            </div>

            {/* Main Card */}
            <div className="bg-white rounded-lg p-4 sm:p-6 w-full sm:w-72 lg:w-80 card-shadow">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center mr-3">
                  <span className="text-gray-500 font-bold text-sm">C</span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">$12,347.23</div>
                <div className="text-gray-500 text-sm">Combined balance</div>
              </div>

              <div className="border-t pt-4">
                <div className="text-sm text-gray-500 mb-2">Phone Number</div>
                <div className="flex justify-between items-center">
                  <div className="text-gray-700 text-sm sm:text-base">+263 ** *** **67</div>
                  <div className="font-bold text-gray-800 text-sm sm:text-base">$2,546.64</div>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <div className="text-gray-400 text-sm">ecocash</div>
                  <button className="bg-gray-100 text-gray-600 px-2 sm:px-3 py-1 rounded text-xs sm:text-sm">
                    View All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
