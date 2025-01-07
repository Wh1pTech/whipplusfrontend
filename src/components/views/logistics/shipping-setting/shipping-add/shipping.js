
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import Router, { useRouter } from "next/router";
import { createShippingRatesAction, getShippingRateAction, updateShippingRatesAction } from "@/components/actions/DocumentActions";


const schema = yup.object().shape({
  // name: yup.string().required('Business name is a required field'),
  // photo: yup.array().min(1, "Please upload atleast one Image").max(1, 'Only one image can be uploaded'),


});

function ShippingAdd() {
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  let id = router?.query?.id;
  useEffect(() => {
    if (id) {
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
  }, [id]);
  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }
  const formik = useFormik({
    initialValues: {
      name: shippingData && shippingData.name ? shippingData.name : '',
      price: shippingData && shippingData.price ? shippingData.price : 0,
      from_weight: shippingData && shippingData.from_weight ? shippingData.from_weight : '',
      to_weight: shippingData && shippingData.to_weight ? shippingData.to_weight : '',
      from_zipcode: shippingData && shippingData.from_zipcode ? (shippingData.from_zipcode).toString() : '',
      to_zipcode: shippingData && shippingData.to_zipcode ? (shippingData.to_zipcode).toString() : '',
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = values;
      actions.setSubmitting(true);
      if (id) {
        updateShippingRatesAction(id, payload, (response, err) => {
          if (response) {
            actions.setSubmitting(false);
            redirectUrl();
          } else {
            console.log(err);
          }
        });
      } else {
        createShippingRatesAction(payload, (response, err) => {
          if (response) {
            actions.setSubmitting(false);
            redirectUrl();
          } else {
            console.log(err);
          }
        });
      }

    }
  });



  return (
    <div>
      {loading ?
        <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
          <span className="visually-hidden">Loading...</span>
        </div></div> : <form onSubmit={formik.handleSubmit}>
          <div className='d-flex flex-row mt-5'>
            <button className='btn btn-danger me-4' type="button" onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
            <p className='my-auto fs-18 fw-semibold'>Add Rates</p>
          </div>
          <hr className="py-2" />
          <div className="col-sm-6">
            <div className="mb-3 row ">
              <label htmlFor="name" className="col-sm-4 col-form-label  fs-14">Name</label>
              <div className="col-sm-8">
                <input type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
                {formik.errors.name && formik.touched.name && (
                  <p className=" text-danger">{formik.errors.name}</p>
                )}
              </div>
            </div>
            <div className="mb-3 row ">
              <label htmlFor="from_zipcode" className="col-sm-4 col-form-label  fs-14">Zip From</label>
              <div className="col-sm-8">
                <input type="text" name="from_zipcode" value={formik.values.from_zipcode} className={`form-control p-2 ${formik.errors.from_zipcode && formik.touched.from_zipcode && "error"}`} id="from_zipcode" placeholder="Insert Zipcode" onChange={formik.handleChange} />
                {formik.errors.from_zipcode && formik.touched.from_zipcode && (
                  <p className=" text-danger">{formik.errors.from_zipcode}</p>
                )}
              </div>
            </div>
            <div className="mb-3 row ">
              <label htmlFor="to_zipcode" className="col-sm-4 col-form-label  fs-14">Zip To</label>
              <div className="col-sm-8">
                <input type="text" name="to_zipcode" value={formik.values.to_zipcode} className={`form-control p-2 ${formik.errors.to_zipcode && formik.touched.to_zipcode && "error"}`} id="name" placeholder="Insert Zipcode" onChange={formik.handleChange} />
                {formik.errors.to_zipcode && formik.touched.to_zipcode && (
                  <p className=" text-danger">{formik.errors.to_zipcode}</p>
                )}
              </div>
            </div>
            <div className="mb-3 row ">
              <label htmlFor="from_weight" className="col-sm-4 col-form-label  fs-14">Weight From</label>
              <div className="col-sm-8">
                <input type="text" name="from_weight" value={formik.values.from_weight} className={`form-control p-2 ${formik.errors.from_weight && formik.touched.from_weight && "error"}`} id="from_weight" placeholder="Insert Weight" onChange={formik.handleChange} />
                {formik.errors.from_weight && formik.touched.from_weight && (
                  <p className=" text-danger">{formik.errors.from_weight}</p>
                )}
              </div>
            </div>
            <div className="mb-3 row ">
              <label htmlFor="to_weight" className="col-sm-4 col-form-label  fs-14">Weight To</label>
              <div className="col-sm-8">
                <input type="text" name="to_weight" value={formik.values.to_weight} className={`form-control p-2 ${formik.errors.to_weight && formik.touched.to_weight && "error"}`} id="to_weight" placeholder="Insert Weight" onChange={formik.handleChange} />
                {formik.errors.to_weight && formik.touched.to_weight && (
                  <p className=" text-danger">{formik.errors.to_weight}</p>
                )}
              </div>
            </div>
            <div className="mb-3 row ">
              <label htmlFor="price" className="col-sm-4 col-form-label  fs-14">Price</label>
              <div className="col-sm-8">
                <input type="Number" name="price" value={Math.ceil(formik.values.price)} className={`form-control p-2 ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="Insert Price" onChange={formik.handleChange} />
                {formik.errors.price && formik.touched.price && (
                  <p className=" text-danger">{formik.errors.price}</p>
                )}
              </div>
            </div>
            <div className="my-5 text-end">
              <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => redirectUrl()}>Cancel</button>
              <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
            </div>
          </div>
        </form>}
    </div>
  );
}

export default ShippingAdd;