import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { getColdChainRateAction } from "@/components/actions/DocumentActions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";

function ColdChainRateView() {
  const [rateData, setRateData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let id = router?.query?.id;
  const user = useSelector(state => state.data.user);

  useEffect(() => {
    if (id && token) {
      setLoading(true);
      getColdChainRateAction(id, (response, err) => {
        if (response) {
          setRateData(response.rate);
          setLoading(false);
        } else {
          console.log(err);
          setLoading(false);
        }
      });
    }
  }, [id, token]);

  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=cold_chain_weight')
  }

  return (
    <div>
      {loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <div>
          <div className='d-flex flex-row mt-5'>
            <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}>
              <i className="bi bi-arrow-left mx-1"></i>Back
            </button>
            <p className='my-auto fs-18 fw-semibold'>View Cold Chain Rate</p>
            {UserRolePermission(user) && (
              <button 
                className="btn btn-primary p-2 px-3 fs-14 fw-semibold ms-auto" 
                onClick={() => Router.push(`/logistics/settings/cold-chain-rate/${id}/edit`)}
              >
                <i className="bi bi-pencil me-2"></i>Edit
              </button>
            )}
          </div>
          <hr className="py-2" />
          
          <div className="container">
            <div className="row">
              <div className="col-md-8">
                <div className="card">
                  <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">Cold Chain Rate Details</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Country:</p>
                          <p className="col-8">
                            <span className="badge bg-primary fs-6">{rateData?.country}</span>
                          </p>
                        </div>
                        
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Weight From:</p>
                          <p className="col-8">{rateData?.weight_from} kg</p>
                        </div>
                        
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Weight To:</p>
                          <p className="col-8">{rateData?.weight_to} kg</p>
                        </div>
                      </div>
                      
                      <div className="col-md-6">
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>KV Rate:</p>
                          <p className="col-8">
                            <span className="badge bg-success fs-6">RM {rateData?.kv_rate}</span>
                          </p>
                        </div>
                        
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Non-KV Rate:</p>
                          <p className="col-8">
                            <span className="badge bg-info fs-6">RM {rateData?.non_kv_rate}</span>
                          </p>
                        </div>
                        
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Status:</p>
                          <p className="col-8">
                            <span className={`badge ${rateData?.is_active ? 'bg-success' : 'bg-danger'} fs-6`}>
                              {rateData?.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <hr />
                    
                    <div className="row">
                      <div className="col-md-6">
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Created At:</p>
                          <p className="col-8">
                            {rateData?.created_at ? new Date(rateData.created_at).toLocaleString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="col-md-6">
                        <div className='d-flex flex-row mb-3'>
                          <p className='fw-semibold me-3 col-4'>Updated At:</p>
                          <p className="col-8">
                            {rateData?.updated_at ? new Date(rateData.updated_at).toLocaleString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Rate Calculation Example */}
                <div className="card mt-4">
                  <div className="card-header bg-info text-white">
                    <h5 className="mb-0">Rate Calculation Example</h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <h6>For KV (Klang Valley) Delivery:</h6>
                        <p className="text-success fs-5 fw-bold">RM {rateData?.kv_rate}</p>
                        <small className="text-muted">
                          For packages weighing between {rateData?.weight_from}kg - {rateData?.weight_to}kg
                        </small>
                      </div>
                      <div className="col-md-6">
                        <h6>For Non-KV Delivery:</h6>
                        <p className="text-info fs-5 fw-bold">RM {rateData?.non_kv_rate}</p>
                        <small className="text-muted">
                          For packages weighing between {rateData?.weight_from}kg - {rateData?.weight_to}kg
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ColdChainRateView;
