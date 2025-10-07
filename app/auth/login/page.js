'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthLayout from '../../components/AuthLayout';
import AuthForm from '../../components/AuthForm';
import { auth } from '../../lib/supabase';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await auth.signIn(formData.email, formData.password);
      
      if (error) throw error;
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Welcome Back" 
      subtitle="Sign in to your changemoney account"
      formType="login"
    >
      <AuthForm
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        formType="login"
        submitText={isLoading ? "Signing in..." : "Log in"}
        linkText="Don't have an account?"
        linkHref="/auth/signup"
        linkLabel="Sign up"
        error={error}
        isLoading={isLoading}
      />
    </AuthLayout>
  );
}
