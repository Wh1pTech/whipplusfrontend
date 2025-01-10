
import React,{ useEffect,useRef,useState } from "react";
import * as yup from "yup";
import Router,{ useRouter } from "next/router";
import { getShippingRateAction } from "@/components/actions/DocumentActions";
function ShippingView() {
  const [shippingData,setShippingData]=useState({});
  const token=localStorage.getItem('auth_token');
  const [loading,setLoading]=useState(false);
  const rangeOfRatesRef=useRef();
  const router=useRouter();
  let id=router?.query?.id;
  useEffect(() => {
    if (id) {
      setLoading(true);
      getShippingRateAction(id,(response,err) => {
        if (response) {
          console.log("shippingdata",response.data);
          setShippingData(response.data);
          setLoading(false);
        } else {
          console.log(err);
        }
      });
    }
  },[id]);
  const redirectUrl=() => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }

  return (
    <>
      <div>
        {loading?
          <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div></div>:<div>
            <div className='d-flex flex-row mt-5'>
              <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
              <p className='my-auto fs-18 fw-semibold'>View Shipping Rates</p>
            </div>
            <hr className="py-2" />

            {/* {shippingData&&shippingData?.range_of_rates?.map((item,index) => {
              return (
                <div className='row mt-5' key={index}>
                  <div className='col-md-6'>
                    <div className='d-flex flex-row'>
                      <p className='fw-semibold me-3'>From Weight:</p>
                      <p>{item.from_weight}</p>
                    </div>
                    <div className='d-flex flex-row'>
                      <p className='fw-semibold me-3'>To Weight:</p>
                      <p>{item.to_weight}</p>
                    </div>
                    <div className='d-flex flex-row'>
                      <p className='fw-semibold me-3'>Price:</p>
                      <p>{item.price}</p>
                    </div>
                  </div>
                </div>
              )
            })} */}
            <div className='row mt-5'>
              <div className='col-md-6'>
                <div className='d-flex flex-row'>
                  <p className='fw-semibold me-3'>From Weight:</p>
                  <p>{shippingData.from_weight}</p>
                </div>
                <div className='d-flex flex-row'>
                  <p className='fw-semibold me-3'>To Weight:</p>
                  <p>{shippingData.to_weight}</p>
                </div>
                <div className='d-flex flex-row'>
                  <p className='fw-semibold me-3'>Price:</p>
                  <p>{shippingData.price}</p>
                </div>
              </div>
            </div>

          </div>
        }
      </div></>
  );
}

export default ShippingView;