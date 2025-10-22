import React, { useEffect } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { useColdChain } from "@/redux/coldChain/useColdChain";

function ColdChainRateView() {
  const router = useRouter();
  const { id } = router.query;
  const { 
    currentRate, 
    loadingRate, 
    loadRateById, 
    clearCurrentRateData,
    clearErrorData 
  } = useColdChain();

  useEffect(() => {
    if (id) {
      loadRateById(id);
      console.log(currentRate?.data?.rate);
    }
    
    // Cleanup on unmount
    return () => {
      clearCurrentRateData();
      clearErrorData();
    };
  }, [id, loadRateById, clearCurrentRateData, clearErrorData]);

  const handleEdit = () => {
    router.push(`/logistics/settings/cold-chain-rate/${id}/edit`);
  };

  const handleBack = () => {
    router.push('/logistics/settings?tab=other-settings&subTab=cold_chain_weight');
  };

  // Skeleton Loader Component
  const SkeletonLoader = () => (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <div className="skeleton-text skeleton-title"></div>
                <div className="d-flex gap-2">
                  <div className="skeleton-button"></div>
                  <div className="skeleton-button"></div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-value"></div>
                  </div>
                </div>
              </div>

              <hr />

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-badge"></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-value"></div>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-large-value"></div>
                    <div className="skeleton-text skeleton-small"></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-large-value"></div>
                    <div className="skeleton-text skeleton-small"></div>
                  </div>
                </div>
              </div>

              <hr />

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-value"></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-text skeleton-value"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loadingRate) {
    return <SkeletonLoader />;
  }

  if (!currentRate?.data?.rate) {
    return (
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Rate not found
                </div>
                <button className="btn btn-primary" onClick={handleBack}>
                  Back to Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <h4 className="mb-0">Cold Chain Rate Details</h4>
                <div className="d-flex gap-2">
                  <button 
                    type="button" 
                    className="btn btn-outline-primary"
                    onClick={handleEdit}
                  >
                    <i className="bi bi-pencil me-2"></i>
                    Edit
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary"
                    onClick={handleBack}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Settings
                  </button>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Rate ID</h6>
                    <p className="fs-5 mb-0">#{currentRate.data.rate.id}</p>
                  </div>
                </div>
              </div>

              <hr />

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Country</h6>
                    <span className="badge bg-primary fs-6">{currentRate.data.rate.country}</span>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Max Weight</h6>
                    <p className="fs-5 mb-0">{currentRate.data.rate.max_weight} kg</p>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">KV Rate (Known Value)</h6>
                    <p className="fs-4 mb-0 text-success">RM {currentRate.data.rate.rate_kv}</p>
                    <small className="text-muted">For shipments with declared value</small>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Non-KV Rate</h6>
                    <p className="fs-4 mb-0 text-info">RM {currentRate.data.rate.rate_nkv}</p>
                    <small className="text-muted">For shipments without declared value</small>
                  </div>
                </div>
              </div>

              <hr />

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Created At</h6>
                    <p className="mb-0">{new Date(currentRate.data.rate.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <h6 className="text-muted mb-2">Last Updated</h6>
                    <p className="mb-0">{new Date(currentRate.data.rate.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ColdChainRateView;
