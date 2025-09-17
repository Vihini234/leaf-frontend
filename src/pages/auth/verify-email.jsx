import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Mail, Loader2, XCircle, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authService } from '@/lib/services';
import { AuthBackground } from '@/components/auth-background';

export default function EmailVerificationPage() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();
  const { t } = useTranslation();
  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      verifyEmail();
    } else {
      setError('Invalid verification link. No token provided.');
      setLoading(false);
    }
  }, [token]);

  const verifyEmail = async () => {
    try {
      const response = await authService.verifyEmail(token);
      
      if (response.success) {
        setSuccess(true);
        setMessage(response.message);
      } else {
        setError(response.message || 'Email verification failed');
      }
    } catch (err) {
      setError('Failed to verify email. Please try again.');
      console.error('Email verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex">
        <AuthBackground />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-center text-gray-600 dark:text-gray-400">
                  Verifying your email address...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex">
        <AuthBackground />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-green-800 dark:text-green-400">
                    Email Verified Successfully!
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    Your account is now fully activated
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <Alert className="border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/10 dark:text-green-400">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>{message}</AlertDescription>
              </Alert>
              
              <div className="text-center space-y-2">
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full w-fit mx-auto">
                  <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-green-800 dark:text-green-400">
                    Welcome to Leaf Platform!
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You can now access all features and start using our services.
                  </p>
                </div>
              </div>
            </CardContent>
            
            <div className="p-6 pt-0 space-y-3">
              <Button onClick={() => navigate('/login')} className="w-full">
                Continue to Login
              </Button>
              <Button 
                onClick={() => navigate('/')} 
                variant="outline" 
                className="w-full"
              >
                Go to Homepage
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <AuthBackground />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-red-800 dark:text-red-400">
                  Verification Failed
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Unable to verify your email address
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            
            <div className="mt-4 text-center space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This verification link may have expired or is invalid.
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Please try requesting a new verification email from your account.
              </p>
            </div>
          </CardContent>
          
          <div className="p-6 pt-0 space-y-3">
            <Button onClick={() => navigate('/login')} className="w-full">
              Go to Login
            </Button>
            <div className="flex items-center justify-center">
              <Link
                to="/"
                className="flex items-center text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back to Homepage
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}