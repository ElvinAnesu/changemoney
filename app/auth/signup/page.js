'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthLayout from '../../components/AuthLayout';
import AuthForm from '../../components/AuthForm';
import { auth, supabase } from '../../lib/supabase';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    confirmPassword: ''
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
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await auth.signUp(formData.email, formData.password);
      
      if (error) throw error;
      
      // Create user profile in the database
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            firstname: formData.firstname,
            lastname: formData.lastname,
            usd_balance: 0,
            zig_usd: 0
          });
        
        if (profileError) {
          console.error('Profile creation error:', profileError);
          // Don't throw error here as user is already created in auth
        }
      }
      
      // Redirect to verify email page
      router.push('/auth/verify-email?email=' + encodeURIComponent(formData.email));
    } catch (err) {
      setError(err.message || 'An error occurred during signup.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Get Started" 
      subtitle="Welcome to changemoney - Let's create your account"
      formType="signup"
    >
      <AuthForm
        formData={formData}
        handleChange={handleChange}
        handleSubmit={handleSubmit}
        formType="signup"
        submitText={isLoading ? "Creating Account..." : "Sign up"}
        linkText="Already have an account?"
        linkHref="/auth/login"
        linkLabel="Log in"
        error={error}
        isLoading={isLoading}
      />
    </AuthLayout>
  );
}
