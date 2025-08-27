import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

function NinjaVanAuthError() {
  const router = useRouter();
  const [error, setError] = useState('Authentication failed');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const { error: errorParam, error_description } = router.query;
    
    if (errorParam) {
      setError(error_description || errorParam);
    }

    // Start countdown from 10 seconds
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
  }, [router.query]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center p-5">
                <div className="mb-4">
                  <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                </div>
                <h4 className="text-danger mb-3">Authentication Failed</h4>
                <p className="text-muted mb-4">
                  {error}
                </p>
                <div className="d-flex align-items-center justify-content-center text-muted mb-4">
                  <small>
                    <i className="bi bi-clock me-2"></i>
                    Redirecting to settings in {countdown} seconds...
                  </small>
                </div>
                <div className="d-grid gap-2">
                  <button 
                    className="btn btn-primary"
                    onClick={() => router.push('/settings')}
                  >
                    Back to Settings
                  </button>
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => router.push('/ninjavan/auth/retry')}
                  >
                    Try Again
                  </button>
                </div>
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

export default NinjaVanAuthError;
