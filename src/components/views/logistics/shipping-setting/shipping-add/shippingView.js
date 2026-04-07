import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import { getShippingRateAction, duplicateShippingRateAction } from "@/components/actions/DocumentActions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";
import { locationsOption, partnerTypeOptions, shippingTypeOptions, CountryOptions } from "@/components/constants/AppConstant";
import Skeleton from "@/components/common/Skeleton";

function ShippingView() {
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let id = router?.query?.id;
  const user = useSelector(state => state.data.user);

  useEffect(() => {
    if (id && token) {
      setLoading(true);
      getShippingRateAction(id, (response, err) => {
        if (response) {
          setShippingData(response.data);
          setLoading(false);
        } else {
          console.log(err);
          setLoading(false);
        }
      });
    }
  }, [id, token]);

  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }

  const handleClone = () => {
    if (id) {
      setLoading(true);
      duplicateShippingRateAction(id, (response, err) => {
        setLoading(false);
        if (response) {
          Router.push(`/logistics/settings/shipping-price/${response.data.id}`);
        } else {
          console.error(err);
        }
      });
    }
  };

  // Helper function to get display value from options
  const getDisplayValue = (value, options) => {
    if (!value && value !== 0 && value !== '0') return '-';
    const option = options?.find(opt => 
      opt.value === value || 
      String(opt.value) === String(value) || 
      Number(opt.value) === Number(value)
    );
    return option?.label || value || '-';
  };

  // Parse range of rates safely
  const getRangeOfRates = () => {
    try {
      if (shippingData?.range_of_rates) {
        return typeof shippingData.range_of_rates === 'string' 
          ? JSON.parse(shippingData.range_of_rates) 
          : shippingData.range_of_rates;
      }
      return [];
    } catch (error) {
      console.error('Error parsing range_of_rates:', error);
      return [];
    }
  };

  const rangeOfRates = getRangeOfRates();

  // Skeleton Loading Component
  const ShippingViewSkeleton = () => (
    <div>
      {/* Header Skeleton */}
      <div className='d-flex flex-row mt-5 align-items-center mb-4'>
        <Skeleton type="text" width="80px" height="38px" className="me-4" />
        <Skeleton type="text" width="200px" height="24px" />
        <Skeleton type="text" width="100px" height="38px" className="ms-auto" />
      </div>
      <hr className="py-2" />
      
      <div className="col-sm-9">
        {/* Basic Information Card Skeleton */}
        <div className="card mb-4">
          <div className="card-header">
            <Skeleton type="text" width="150px" height="24px" />
          </div>
          <div className="card-body">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="row mb-3">
                <div className="col-sm-4">
                  <Skeleton type="text" width="120px" height="20px" />
                </div>
                <div className="col-sm-8">
                  <Skeleton type="text" width="200px" height="20px" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Range of Rates Card Skeleton */}
        <div className="card">
          <div className="card-header">
            <Skeleton type="text" width="140px" height="24px" />
          </div>
          <div className="card-body">
            {/* Header Row Skeleton */}
            <div className="row mb-3 border-bottom pb-2">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="col-md-2">
                  <Skeleton type="text" width="80px" height="20px" />
                </div>
              ))}
            </div>

            {/* Rate Rows Skeleton */}
            {[1, 2, 3].map((item) => (
              <div key={item} className="row mb-3 align-items-center">
                <div className="col-md-2">
                  <Skeleton type="circle" width="28px" height="28px" />
                </div>
                <div className="col-md-2">
                  <Skeleton type="text" width="60px" height="20px" />
                </div>
                <div className="col-md-2">
                  <Skeleton type="text" width="60px" height="20px" />
                </div>
                <div className="col-md-2">
                  <Skeleton type="text" width="80px" height="20px" />
                </div>
                <div className="col-md-2">
                  <Skeleton type="text" width="80px" height="20px" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {loading ? (
        <ShippingViewSkeleton />
      ) : (
        <div>
          <div className='d-flex flex-row mt-5 align-items-center'>
            <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}>
              <i className="bi bi-arrow-left mx-1"></i>Back
            </button>
            <p className='my-auto fs-18 fw-semibold mb-0'>View Shipping Rates</p>
            {UserRolePermission(user) && (
              <div className="ms-auto d-flex">
                <button 
                  className="btn btn-outline-success p-2 px-3 fs-14 fw-semibold me-2" 
                  onClick={handleClone}
                >
                  <i className="bi bi-copy me-2"></i>Clone
                </button>
                <button 
                  className="btn btn-outline-primary p-2 px-3 fs-14 fw-semibold" 
                  onClick={() => Router.push(`/logistics/settings/shipping-price/${id}`)}
                >
                  <i className="bi bi-pencil me-2"></i>Edit
                </button>
              </div>
            )}
          </div>
          <hr className="py-2" />
          
          <div className="col-sm-9">
            {/* Basic Information Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Basic Information</h5>
              </div>
              <div className="card-body">
                <div className="row mb-3">
                  <div className="col-sm-4">
                    <label className="form-label fs-14 fw-semibold">Country</label>
                  </div>
                  <div className="col-sm-8">
                    <p className="mb-0">{getDisplayValue(shippingData?.country, CountryOptions)}</p>
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-sm-4">
                    <label className="form-label fs-14 fw-semibold">Name</label>
                  </div>
                  <div className="col-sm-8">
                    <p className="mb-0">{getDisplayValue(shippingData?.name, locationsOption)}</p>
                  </div>
                </div>
                <div className="row mb-3">
                  <div className="col-sm-4">
                    <label className="form-label fs-14 fw-semibold">Type</label>
                  </div>
                  <div className="col-sm-8">
                    <p className="mb-0">{getDisplayValue(shippingData?.type, shippingTypeOptions)}</p>
                  </div>
                </div>
                <div className="row">
                  <div className="col-sm-4">
                    <label className="form-label fs-14 fw-semibold">Partner Type</label>
                  </div>
                  <div className="col-sm-8">
                    <p className="mb-0">{getDisplayValue(shippingData?.partner_type, partnerTypeOptions)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Range of Rates Card */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Range of Rates</h5>
              </div>
              <div className="card-body">
                {rangeOfRates && rangeOfRates.length > 0 ? (
                  <>
                    {/* Header Row */}
                    <div className="row mb-3 border-bottom pb-2">
                      <div className="col-md-2">
                        <label className="form-label fs-14 fw-semibold mb-0">#</label>
                      </div>
                      <div className="col-md-2">
                        <label className="form-label fs-14 fw-semibold mb-0">From Weight</label>
                      </div>
                      <div className="col-md-2">
                        <label className="form-label fs-14 fw-semibold mb-0">To Weight</label>
                      </div>
                      <div className="col-md-2">
                        <label className="form-label fs-14 fw-semibold mb-0">Price</label>
                      </div>
                      <div className="col-md-2">
                        <label className="form-label fs-14 fw-semibold mb-0">Surcharge Price</label>
                      </div>
                    </div>

                    {/* Rate Rows */}
                    {rangeOfRates.map((rate, index) => (
                      <div key={index} className="row mb-3 align-items-center">
                        <div className="col-md-2">
                          <span className="badge bg-secondary">{index + 1}</span>
                        </div>
                        <div className="col-md-2">
                          <p className="mb-0">{rate.from_weight || '-'}</p>
                        </div>
                        <div className="col-md-2">
                          <p className="mb-0">{rate.to_weight || '-'}</p>
                        </div>
                        <div className="col-md-2">
                          <p className="mb-0 fw-semibold">{rate.price ? `$${parseFloat(rate.price).toFixed(2)}` : '-'}</p>
                        </div>
                        <div className="col-md-2">
                          <p className="mb-0">{rate.surcharge_price ? `$${parseFloat(rate.surcharge_price).toFixed(2)}` : '-'}</p>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted mb-0">No rate ranges available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShippingView;