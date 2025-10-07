'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AuthLayout from '../../components/AuthLayout';
import Link from 'next/link';
import { auth } from '../../lib/supabase';

function VerifyEmailForm() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const searchParams = useSearchParams();
  
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    if (token) {
      verifyEmail();
    }
  }, [token]);

  const verifyEmail = async () => {
    setIsVerifying(true);
    setError('');

    try {
      const { data, error } = await auth.verifyEmail(token);
      
      if (error) throw error;
      
      setIsVerified(true);
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const resendVerification = async () => {
    setIsResending(true);
    setError('');

    try {
      const { data, error } = await auth.resendVerification(email);
      
      if (error) throw error;
      
      setResendSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to resend verification email.');
    } finally {
      setIsResending(false);
    }
  };

  if (isVerified) {
    return (
      <AuthLayout 
        title="Email Verified!" 
        subtitle="Your email has been successfully verified"
      >
        <div className="text-center space-y-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Welcome to changemoney!</h3>
            <p className="text-gray-600 text-sm">
              Your account is now active and ready to use.
            </p>
          </div>

          <Link
            href="/auth/login"
            className="w-full bg-green-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 btn-hover text-sm sm:text-base inline-block text-center"
          >
            Continue to Sign In
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (isVerifying) {
    return (
      <AuthLayout 
        title="Verifying Email" 
        subtitle="Please wait while we verify your email address"
      >
        <div className="text-center space-y-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Verifying...</h3>
            <p className="text-gray-600 text-sm">
              This will only take a moment.
            </p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout 
      title="Verify Your Email" 
      subtitle="Please check your email and click the verification link"
    >
      <div className="text-center space-y-6">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Check Your Email</h3>
          <p className="text-gray-600 text-sm mb-4">
            We&apos;ve sent a verification link to your email address.
          </p>
          {email && (
            <p className="text-gray-500 text-xs">
              Sent to: <strong>{email}</strong>
            </p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {resendSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-green-600 text-sm">Verification email sent successfully!</p>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            Didn&apos;t receive the email? Check your spam folder or resend.
          </p>
          
          <button
            onClick={resendVerification}
            disabled={isResending}
            className="w-full bg-gray-100 text-gray-700 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResending ? 'Sending...' : 'Resend Verification Email'}
          </button>
        </div>

        <div className="text-center">
          <p className="text-gray-500 text-sm">
            Already verified?{' '}
            <Link href="/auth/login" className="text-gray-800 font-medium hover:text-green-600">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <AuthLayout title="Loading..." subtitle="Please wait...">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
        </div>
      </AuthLayout>
    }>
      <VerifyEmailForm />
    </Suspense>
  );
}
