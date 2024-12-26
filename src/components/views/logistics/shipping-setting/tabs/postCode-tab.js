
import React, { useEffect, useRef, useState } from "react";
import { useFormik, FieldArray, Field, FormikProvider, ErrorMessage } from "formik";
import * as yup from "yup";
import UploadCsvModal from "@/components/modals/UploadCsvModal";
import { updatePostCodesAction, viewAvailablePincodesAction } from "@/components/actions/DocumentActions";


const schema = yup.object().shape({
  // name: yup.string().required('Business name is a required field'),
  zipcode: yup.string().required('PostCode is required')
});

function PostCodeTab() {
  const [postCodeData, setPostCodeData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [pageSize, setPageSize] = useState(1);
  const [perPageSize, setPerPageSize] = useState(20);

  const getShippingCodes = () => {
    let payload = {
      page: pageSize,
      per_page: perPageSize,
    };
    viewAvailablePincodesAction(payload, (response, err) => {
      if (response) {
        setPostCodeData(response.data);
      } else {
        console.log(err);
      }
    });
  }
  console.log("*****postcode ", postCodeData);

  useEffect(() => {
    getShippingCodes();
  }, []);

  const formik = useFormik({
    initialValues: {
      id: '',
      zipcode: '',

      // email: postCodeData && postCodeData.email ? postCodeData.email : "",
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = {
        zipcode: values.zipcode
      };
      let id = values.id;
      actions.setSubmitting(true);
      updatePostCodesAction(id, payload, (response, err) => {
        if (response) {
          actions.setSubmitting(false);
        } else {
          console.log(err);
        }
      });

    }
  });



  return (
    <div>
      <div className="d-flex flex-row align-items-center">
        <div>
          <h3 className="fs-18">Postcode</h3>
        </div>
        <div className="ms-auto d-flex">
          <div className=" fs-4 my-auto">
            <i class="bi bi-upload me-3 cursor-pointer" data-bs-toggle="modal" data-bs-target="#uploadCsvModal"></i>
          </div>
          {/* {isReadonly && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setIsReadonly(!isReadonly)}><i className="bi bi-pencil me-2"></i>Edit</button>} */}
        </div>
      </div>
      <hr className="py-2" />
      {/* <div className="mb-3 row">
        <label htmlFor="name" className="col-sm-4 col-form-label  fs-14">Name</label>
        <div className="col-sm-6">
          <input type="text" name="name" readOnly={isReadonly} value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
          {formik.errors.name && formik.touched.name && (
            <p className=" text-danger">{formik.errors.name}</p>
          )}
        </div>
      </div> */}
      <form onSubmit={formik.handleSubmit}>
        <div className="mb-3 row row-gap-2">
          {postCodeData && postCodeData.length > 0 && postCodeData.map((code) =>
            <div className="col-sm-3 d-flex gap-2">
              <input type="text" name="zipcode" defaultValue={code.zipcode} id="zipcode" className='form-control p-2' onChange={(e) => { formik.setFieldValue('zipcode', e.target.value); formik.setFieldValue('id', code.id) }} />
              <i type="submit" onClick={formik.handleSubmit} class="bi text-success  bi-check-square-fill fs-3"></i>
              <i type="button" class="bi text-primary   bi-trash3-fill fs-3"></i>

            </div>
          )}
        </div>
      </form>
      {/* <div>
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
      </div> */}
      {/* <div className="mb-1 row">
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
      </div> */}
      {/* <hr className="text-lightgray" /> */}
      <UploadCsvModal updatePostCode={() => getShippingCodes()} />
    </div >
  );
}

export default PostCodeTab;