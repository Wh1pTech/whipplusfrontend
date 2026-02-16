import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { getNinjaVanOAuthRedirect } from '@/components/actions';
import { toast } from 'react-toastify';
import Router from 'next/router';

function NinjaVanAuthRetry() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleRetry = () => {
    setIsLoading(true);
    
    getNinjaVanOAuthRedirect((response, err) => {
      if (response && response.success) {
        if (response.data && response.data.url) {
          Router.push(response.data.url);
        } else {
          toast.error('No redirect URL received from server');
          setIsLoading(false);
        }
      } else {
        toast.error(err?.response?.data?.message || 'Failed to connect with NinjaVan');
        setIsLoading(false);
      }
    });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center p-5">
                <div className="mb-4">
                  <div className="bg-warning bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-arrow-clockwise text-warning" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                </div>
                <h4 className="text-warning mb-3">Retry Connection</h4>
                <p className="text-muted mb-4">
                  Would you like to try connecting with NinjaVan again?
                </p>
                <div className="d-grid gap-2">
                  <button 
                    className={`btn btn-primary ${isLoading ? 'disabled' : ''}`}
                    onClick={handleRetry}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Connecting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-truck me-2"></i>
                        Connect with NinjaVan
                      </>
                    )}
                  </button>
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => router.push('/settings')}
                  >
                    Back to Settings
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

export default NinjaVanAuthRetry; 