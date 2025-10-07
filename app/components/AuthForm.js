import Link from 'next/link';

export default function AuthForm({ 
  formData, 
  handleChange, 
  handleSubmit, 
  formType = 'signup',
  submitText = 'Sign up',
  linkText,
  linkHref,
  linkLabel,
  error = '',
  isLoading = false
}) {
  return (
    <>
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {formType === 'signup' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstname" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstname"
                  name="firstname"
                  value={formData.firstname || ''}
                  onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent input-focus text-sm sm:text-base text-gray-900"
                  placeholder="Enter your first name"
                  required
                />
              </div>
              <div>
                <label htmlFor="lastname" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastname"
                  name="lastname"
                  value={formData.lastname || ''}
                  onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent input-focus text-sm sm:text-base text-gray-900"
                  placeholder="Enter your last name"
                  required
                />
              </div>
            </div>
          </>
        )}
        
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent input-focus text-sm sm:text-base text-gray-900"
            placeholder="Enter your email"
            required
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1 sm:mb-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            {formType === 'login' && (
              <Link href="/auth/forgot-password" className="text-sm text-gray-500 hover:text-green-600">
                Forgot?
              </Link>
            )}
          </div>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent input-focus text-sm sm:text-base text-gray-900"
            placeholder="Enter your password"
            required
          />
        </div>

        {formType === 'signup' && (
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent input-focus text-sm sm:text-base text-gray-900"
              placeholder="Confirm your password"
              required
            />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-green-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 btn-hover text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitText}
        </button>
      </form>

      {/* Link */}
      <div className="text-center mt-4 sm:mt-6">
        <p className="text-gray-500 text-sm sm:text-base">
          {linkText}{' '}
          <Link href={linkHref} className="text-gray-800 font-medium hover:text-green-600">
            {linkLabel}
          </Link>
        </p>
      </div>
    </>
  );
}
