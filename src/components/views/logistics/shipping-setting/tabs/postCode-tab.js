
import React, { useEffect, useRef, useState } from "react";
import { useFormik, FieldArray, Field, FormikProvider, ErrorMessage } from "formik";
import * as yup from "yup";
import { getBillingAction, UpdateUserBillingAction } from "@/components/actions";


const schema = yup.object().shape({
  // name: yup.string().required('Business name is a required field'),
  postcode: yup.array()
    .of(yup.string().required('PostCode is required'))
    .min(1, 'At least one postcode is required'),


});

function PostCodeTab() {
  const [isReadonly, setIsReadonly] = useState(true);
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');

  useEffect(() => {
    if (token) {
      getBillingAction((response, err) => {
        if (response) {
          setShippingData(response.data);
        } else {
          console.log(err);
        }
      });
    }
  }, [token]);

  const formik = useFormik({
    initialValues: {
      postcode: ['40105'],

      // email: shippingData && shippingData.email ? shippingData.email : "",
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = values;
      actions.setSubmitting(true);
      // UpdateUserBillingAction({ ...payload, id: shippingData.id }, (response, err) => {
      //   if (response) {
      //     actions.setSubmitting(false);
      //     setIsReadonly(!isReadonly);
      //   } else {
      //     console.log(err);
      //   }
      // });

    }
  });



  return (
    <div>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className="d-flex flex-row align-items-center">
            <div>
              <h3 className="fs-18">Postcode</h3>
            </div>
            <div className="ms-auto d-flex">
              <div className=" fs-4 my-auto">
                <i class="bi bi-upload me-3 cursor-pointer"></i>
              </div>
              {isReadonly && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setIsReadonly(!isReadonly)}><i className="bi bi-pencil me-2"></i>Edit</button>}
            </div>
          </div>
          <hr className="py-2" />
          <div className="mb-3 row">
            <label htmlFor="name" className="col-sm-4 col-form-label  fs-14">Name</label>
            <div className="col-sm-6">
              <input type="text" name="name" readOnly={isReadonly} value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
              {formik.errors.name && formik.touched.name && (
                <p className=" text-danger">{formik.errors.name}</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="fs-18">Range of rates</h3>
          </div>
          <hr className="text-lightgray" />
          <div className="mb-1 row">
            <label htmlFor="first_item" className="col-sm-4 col-form-label fs-14">First</label>
            <div className="col-sm-6">
              <div className="d-flex flex-row gap-3">
                <div className="">
                  <input type="number" readOnly={isReadonly} name="first_item_range" value={Math.ceil(formik.values.first_item_range)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.first_item_range && formik.touched.first_item_range && "error"}`} id="first_item_range" placeholder="1 Km" />
                  {formik.errors.first_item_range && formik.touched.first_item_range && (
                    <p className=" text-danger">{formik.errors.first_item_range}</p>
                  )}
                </div>
                <div className="">
                  <input type="number" name="first_item_price" value={Math.ceil(formik.values.first_item_price)} className={`form-control p-2 price-field ${formik.errors.first_item_price && formik.touched.first_item_price && "error"}`} id="first_item_price" placeholder="Insert price" onChange={formik.handleChange} />
                  <span className="selected-flag  country">RM</span>
                  {formik.errors.first_item_price && formik.touched.first_item_price && (
                    <p className=" text-danger">{formik.errors.first_item_price}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="mb-1 row">
            <label htmlFor="first_item" className="col-sm-4 col-form-label fs-14">Every Additional</label>
            <div className="col-sm-6">
              <div className="d-flex flex-row gap-3">
                <div className="">
                  <input type="number" readOnly={isReadonly} name="other_item_range" value={Math.ceil(formik.values.other_item_range)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.other_item_range && formik.touched.other_item_range && "error"}`} id="other_item_range" placeholder="1 Kg" />
                  {formik.errors.other_item_range && formik.touched.other_item_range && (
                    <p className=" text-danger">{formik.errors.other_item_range}</p>
                  )}
                </div>
                <div className="">
                  <input type="number" name="other_item_price" value={Math.ceil(formik.values.other_item_price)} className={`form-control p-2 price-field ${formik.errors.other_item_price && formik.touched.other_item_price && "error"}`} id="other_item_price" placeholder="Insert price" onChange={formik.handleChange} />
                  <span className="selected-flag  country">RM</span>
                  {formik.errors.other_item_price && formik.touched.other_item_price && (
                    <p className=" text-danger">{formik.errors.other_item_price}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <hr className="text-lightgray" />
          <FieldArray
            name="postcode"
            render={arrayHelpers => (
              <div className="d-flex flex-row flex-wrap column-gap-4 row-gap-2">
                {formik.values.postcode && formik.values.postcode.length > 0 ? (
                  formik.values.postcode.map((code, index) => (
                    <div key={index} className=" d-flex gap-1">
                      <div>
                        <Field name={`postcode.${index}`} className="form-control w-auto p-2" value={code} />
                        <ErrorMessage name={`postcode[${index}]`} component="div" className="text-danger mb-2" ></ErrorMessage>
                      </div>
                      {(index > 0) && <i class="bi bi-dash-circle fs-2 fw-bolder" onClick={() => arrayHelpers.remove(index)}></i>
                      }
                      {((formik.values.postcode.length) === (index + 1)) &&
                        <i class="bi bi-plus-circle fs-2 fw-bolder"
                          onClick={() => arrayHelpers.insert(index + 1, '')}></i>
                      }
                      {formik.errors.other_item_price && formik.touched.other_item_price && (
                        <p className=" text-danger">{formik.errors.other_item_price}</p>
                      )}


                    </div>
                  ))
                ) : (
                  <i class="bi bi-plus-circle fs-2 fw-bolder"
                    onClick={() => arrayHelpers.push('')}></i>
                )}

              </div>
            )}
          />

          <div className="my-5 text-end">
            <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setIsReadonly(true)}>Cancel</button>
            <button type="submit" disabled={formik.isSubmitting || isReadonly} className="btn btn-primary px-3 ms-3">Save</button>
          </div>
        </form>
      </FormikProvider>
    </div >
  );
}

export default PostCodeTab;