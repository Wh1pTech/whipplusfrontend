import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { processNinjaVanCallback } from '@/components/actions';
import { toast } from 'react-toastify';

function NinjaVanAuthSuccess() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const { access_token, code, state, ...otherParams } = router.query;

    // Check if we have the required parameters
    if (!access_token && !code) {
      setError('Missing required authentication parameters');
      setIsProcessing(false);
      return;
    }

    // If we have access_token directly, it means the OAuth was successful
    if (access_token) {
      setIsSuccess(true);
      setIsProcessing(false);
      // toast.success('Successfully connected with NinjaVan!');
      
      // Start countdown from 10
      setCountdown(10);
      const countdownInterval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            router.push('/settings');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(countdownInterval);
    }

    // If we have code and state, process the OAuth callback
    if (code && state) {
      processNinjaVanCallback(code, state, (response, err) => {
        if (response && response.success) {
          setIsSuccess(true);
          toast.success('Successfully connected with NinjaVan!');
        } else {
          setError(err?.response?.data?.message || 'Failed to complete NinjaVan connection');
          toast.error('Failed to complete NinjaVan connection');
        }
        setIsProcessing(false);
        
        // Start countdown from 10
        setCountdown(10);
        const countdownInterval = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              router.push('/settings');
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        
        return () => clearInterval(countdownInterval);
      });
    } else {
      setError('Invalid OAuth callback parameters');
      setIsProcessing(false);
    }
  }, [router.query]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center p-5">
                {isProcessing ? (
                  <>
                    <div className="mb-4">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                    <h4 className="text-primary mb-3">Processing Authentication</h4>
                    <p className="text-muted mb-0">
                      Please wait while we complete your NinjaVan connection...
                    </p>
                  </>
                ) : isSuccess ? (
                  <>
                    <div className="mb-4">
                      <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '2.5rem' }}></i>
                      </div>
                    </div>
                    <h4 className="text-success mb-3">Connection Successful!</h4>
                    <p className="text-muted mb-4">
                      Your account has been successfully connected with NinjaVan. 
                      You can now use NinjaVan shipping services.
                    </p>
                    <div className="d-flex align-items-center justify-content-center text-muted">
                      <small>
                        <i className="bi bi-clock me-2"></i>
                        Redirecting to settings in {countdown} seconds...
                      </small>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mb-4">
                      <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                        <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '2.5rem' }}></i>
                      </div>
                    </div>
                    <h4 className="text-danger mb-3">Connection Failed</h4>
                    <p className="text-muted mb-4">
                      {error || 'There was an error connecting with NinjaVan. Please try again.'}
                    </p>
                    <button 
                      className="btn btn-primary"
                      onClick={() => router.push('/settings')}
                    >
                      Back to Settings
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {/* NinjaVan Branding */}
            <div className="text-center mt-4">
              <div className="d-flex align-items-center justify-content-center text-muted">
                <i className="bi bi-truck me-2"></i>
                <small>Powered by NinjaVan</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NinjaVanAuthSuccess; 