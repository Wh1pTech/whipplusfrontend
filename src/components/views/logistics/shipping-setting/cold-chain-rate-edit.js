import React, { useEffect } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { useColdChain } from "@/redux/coldChain/useColdChain";

function ColdChainRateEdit() {
  const router = useRouter();
  const { id } = router.query;
  const { 
    currentRate,
    loading,
    loadingRate,
    formData,
    loadRateById,
    updateRate,
    setFormDataData,
    clearCurrentRateData,
    clearErrorData
  } = useColdChain();

  useEffect(() => {
    if (id) {
      loadRateById(id);
    }
    
    // Cleanup on unmount
    return () => {
      clearCurrentRateData();
      clearErrorData();
    };
  }, [id, loadRateById, clearCurrentRateData, clearErrorData]);

  // Update form data when currentRate changes
  useEffect(() => {
    if (currentRate?.data?.rate) {
      setFormDataData({
        country: currentRate.data.rate.country || '',
        max_weight: currentRate.data.rate.max_weight || '',
        rate_kv: currentRate.data.rate.rate_kv || '',
        rate_nkv: currentRate.data.rate.rate_nkv || ''
      });
    }
  }, [currentRate, setFormDataData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormDataData({
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.country || !formData.max_weight || !formData.rate_kv || !formData.rate_nkv) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (parseFloat(formData.max_weight) <= 0) {
      toast.error("Max weight must be greater than 0");
      return;
    }

    if (parseFloat(formData.rate_kv) < 0 || parseFloat(formData.rate_nkv) < 0) {
      toast.error("Rates cannot be negative");
      return;
    }

    try {
      await updateRate(id, formData);
      toast.success("Cold chain rate updated successfully");
      router.push('/logistics/settings?tab=other-settings&subTab=cold_chain_weight');
    } catch (error) {
      toast.error(error.message || "Failed to update cold chain rate");
    }
  };

  const handleCancel = () => {
    router.push('/logistics/settings?tab=other-settings&subTab=cold_chain_weight');
  };

  // Skeleton Loader Component for Edit Form
  const EditSkeletonLoader = () => (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <div className="skeleton-text skeleton-title"></div>
                <div className="skeleton-button"></div>
              </div>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-input"></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-input"></div>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-input"></div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <div className="skeleton-text skeleton-label"></div>
                    <div className="skeleton-input"></div>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-12">
                  <div className="mb-3">
                    <div className="skeleton-alert"></div>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <div className="skeleton-button"></div>
                <div className="skeleton-button"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (loadingRate) {
    return <EditSkeletonLoader />;
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <h4 className="mb-0">Edit Cold Chain Rate</h4>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary"
                  onClick={handleCancel}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Back to Settings
                </button>
              </div>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="country" className="form-label">
                        Country <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Country</option>
                        <option value="MY">Malaysia (MY)</option>
                        <option value="SG">Singapore (SG)</option>
                        <option value="TH">Thailand (TH)</option>
                        <option value="ID">Indonesia (ID)</option>
                        <option value="PH">Philippines (PH)</option>
                        <option value="VN">Vietnam (VN)</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="max_weight" className="form-label">
                        Max Weight (kg) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        id="max_weight"
                        name="max_weight"
                        value={formData.max_weight}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0.01"
                        required
                        placeholder="Enter max weight in kg"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="rate_kv" className="form-label">
                        KV Rate (RM) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        id="rate_kv"
                        name="rate_kv"
                        value={formData.rate_kv}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0"
                        required
                        placeholder="Enter KV rate in RM"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="rate_nkv" className="form-label">
                        Non-KV Rate (RM) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        id="rate_nkv"
                        name="rate_nkv"
                        value={formData.rate_nkv}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0"
                        required
                        placeholder="Enter Non-KV rate in RM"
                      />
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-lg me-2"></i>
                        Update Rate
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ColdChainRateEdit;
