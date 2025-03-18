
import React, { useEffect, useRef, useState } from "react";
import * as yup from "yup";
import Router, { useRouter } from "next/router";
import { getShippingRateAction } from "@/components/actions/DocumentActions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";

function ShippingView() {
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const rangeOfRatesRef = useRef();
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
        }
      });
    }
  }, [id, token]);
  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }

  return (
    <>
      <div>
        {loading ?
          <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div></div> : <div>
            <div className='d-flex flex-row mt-5 '>
              <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
              <p className='my-auto fs-18 fw-semibold'>View Shipping Rates</p>
              {UserRolePermission(user) && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold ms-auto" onClick={() => Router.push(`/logistics/settings/shipping-price/${id}`)}><i className="bi bi-pencil me-2"></i>Edit</button>}
            </div>
            <hr className="py-2" />
            <div className="container">
              <div className='row mt-5'>

                <div className='col-md-6'>
                  {shippingData?.name && <div className='d-flex flex-row'>
                    <p className='fw-semibold me-3'>Name:</p>
                    <p>{shippingData?.name}</p>
                  </div>}
                  {shippingData?.from_zipcode && <div className='d-flex flex-row'>
                    <p className='fw-semibold me-3'>From Zipcode:</p>
                    <p>{shippingData.from_zipcode}</p>
                  </div>}
                  {shippingData?.to_zipcode && <div className='d-flex flex-row'>
                    <p className='fw-semibold me-3'>To Zipcode:</p>
                    <p>{shippingData.to_zipcode}</p>
                  </div>}
                  <hr />
                  <div className="d-flex flex-row flex-wrap">
                    {shippingData && shippingData.range_of_rates && JSON.parse(shippingData.range_of_rates).map((data) =>
                      <div className="d-flex flex-row gap-5">
                        <div className='d-flex flex-row'>
                          <p className='fw-semibold me-3'>From Weight:</p>
                          <p>{data.from_weight}</p>
                        </div>
                        <div className='d-flex flex-row'>
                          <p className='fw-semibold me-3'>To Weight:</p>
                          <p>{data.to_weight}</p>
                        </div>
                        <div className='d-flex flex-row'>
                          <p className='fw-semibold me-3'>Price:</p>
                          <p>{data.price}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      </div></>
  );
}

export default ShippingView;