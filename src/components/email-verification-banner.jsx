import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mail, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { authService } from '@/lib/services';

export function EmailVerificationBanner({ user, onVerificationComplete }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(null);

  useEffect(() => {
    if (user?.id) {
      checkVerificationStatus();
    }
  }, [user]);

  const checkVerificationStatus = async () => {
    try {
      const response = await authService.getVerificationStatus(user.id);
      if (response.success) {
        setVerificationStatus(response.data);
      }
    } catch (err) {
      console.error('Failed to check verification status:', err);
    }
  };

  const handleResendVerification = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await authService.resendEmailVerification(user.id);
      
      if (response.success) {
        setMessage(response.message);
      } else {
        setError(response.message || 'Failed to resend verification email');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Resend verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Don't show if user is verified, dismissed, or no verification status
  if (!user || !verificationStatus || verificationStatus.email_verified || dismissed) {
    return null;
  }

  return (
    <Alert className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-900/10 dark:text-amber-400">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between w-full">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <span className="font-medium">Email verification required</span>
          </div>
          <p className="text-sm mt-1">
            Please verify your email address ({verificationStatus.email}) to access all features.
          </p>
          
          {message && (
            <div className="mt-2 p-2 bg-green-100 dark:bg-green-900/20 rounded text-green-700 dark:text-green-400 text-sm">
              <div className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                {message}
              </div>
            </div>
          )}
          
          {error && (
            <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/20 rounded text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 ml-4">
          <Button
            onClick={handleResendVerification}
            disabled={loading}
            size="sm"
            variant="outline"
            className="bg-white dark:bg-gray-800 border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/20"
          >
            {loading ? (
              <>
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="mr-1 h-3 w-3" />
                Resend
              </>
            )}
          </Button>
          
          <Button
            onClick={() => setDismissed(true)}
            size="sm"
            variant="ghost"
            className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}