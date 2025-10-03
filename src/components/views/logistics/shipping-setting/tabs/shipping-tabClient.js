
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { getBillingAction, UpdateUserBillingAction } from "@/components/actions";


const schema = yup.object().shape({
  // name: yup.string().required('Business name is a required field'),
  // photo: yup.array().min(1, "Please upload atleast one Image").max(1, 'Only one image can be uploaded'),


});

function ShippingTab() {
  const [isReadonly, setIsReadonly] = useState(true);
  const [shippingData, setShippingData] = useState({});
  const token = localStorage.getItem('auth_token');
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState([]);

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

      // email: shippingData && shippingData.email ? shippingData.email : "",
      photo: [],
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
  const handleDivClick = () => {
    fileInputRef.current.click();
  };
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedfiles(file);
      // setSelectedfiles([...selectedfiles, file])
      if (file.size > 5000000) {
        formik.setFieldError('photo', 'File size should not exceed 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview([e.target.result]);
        formik.setFieldValue('photo', [e.target.result]);
        // setPreview([...preview, e.target.result]);
      };
      reader.readAsDataURL(file);
    }
  };


  return (
    <div>
      <form onSubmit={formik.handleSubmit}>
        <div className="d-flex flex-row align-items-center">
          <div>
            <h3 className="fs-18">Based on Weight </h3>
          </div>
          <div className="ms-auto">
            {isReadonly && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setIsReadonly(!isReadonly)}><i className="bi bi-pencil me-2"></i>Edit</button>}
          </div>
        </div>
        <hr className="py-2" />
        <div className="mb-3 row">
          <label htmlFor="name" className="col-sm-4 col-form-label  fs-14">Name</label>
          <div className="col-sm-6">
            <input type="text" name="name" readOnly={isReadonly} value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Weight" onChange={formik.handleChange} />
            {formik.errors.name && formik.touched.name && (
              <p className=" text-danger">{formik.errors.name}</p>
            )}
          </div>
        </div>
        <div className="mb-3 row">
          <label htmlFor="photo" className="col-sm-4 col-form-label fs-14">Upload Logo / Image</label>
          <div className="col-sm-6">
            <input className="d-none" type="file" accept="image/png, image/jpeg , image/jpg" ref={fileInputRef} onChange={handleFileChange} />
            <div className="d-flex flex-row column-gap-3">
              {formik.values.photo.length > 0 && formik.values.photo.map((item) => <img src={item} alt="Preview" className="img-preview img-fluid" />)}
              <div className="text-center image-input rounded border border-1">
                <div className="cursor-pointer" onClick={handleDivClick} >
                  <div className="upload-font"><i className="bi bi-cloud-upload"></i></div>
                  <p className="mb-0 fs-14">
                    <span className="fw-semibold text-primary cursor-pointer">Click to upload </span>
                    or drag and drop </p>
                  <span className="fs-12">
                    SVG, PNG, JPG or GIF (max. 800x400px)
                  </span>
                </div>
              </div>
            </div>
            {formik.errors.photo && formik.touched.photo && (
              <p className=" text-danger">{formik.errors.photo}</p>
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
                <input type="number"
                  onWheel={(e) => e.preventDefault()} // scroll disable
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                    }
                  }} // prevent arrow key changes
                  readOnly={isReadonly} name="first_item_weight" value={Math.ceil(formik.values.first_item_weight)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.first_item_weight && formik.touched.first_item_weight && "error"}`} id="first_item_weight" placeholder="1 Kg" />
                {formik.errors.first_item_weight && formik.touched.first_item_weight && (
                  <p className=" text-danger">{formik.errors.first_item_weight}</p>
                )}
              </div>
              <div className="">
                <input type="number"
                  onWheel={(e) => e.preventDefault()} // scroll disable
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                    }
                  }} // prevent arrow key changes
                  name="first_item_price" value={Math.ceil(formik.values.first_item_price)} className={`form-control p-2 price-field ${formik.errors.first_item_price && formik.touched.first_item_price && "error"}`} id="first_item_price" placeholder="Insert price" onChange={formik.handleChange} />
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
                <input type="number"
                  onWheel={(e) => e.preventDefault()} // scroll disable
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                    }
                  }} // prevent arrow key changes
                  readOnly={isReadonly} name="other_item_weight" value={Math.ceil(formik.values.other_item_weight)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.other_item_weight && formik.touched.other_item_weight && "error"}`} id="other_item_weight" placeholder="1 Kg" />
                {formik.errors.other_item_weight && formik.touched.other_item_weight && (
                  <p className=" text-danger">{formik.errors.other_item_weight}</p>
                )}
              </div>
              <div className="">
                <input
                  type="number"
                  onWheel={(e) => e.preventDefault()} // scroll disable
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault();
                    }
                  }} // prevent arrow key changes
                  name="other_item_price" value={Math.ceil(formik.values.other_item_price)} className={`form-control p-2 price-field ${formik.errors.other_item_price && formik.touched.other_item_price && "error"}`} id="other_item_price" placeholder="Insert price" onChange={formik.handleChange} />
                <span className="selected-flag  country">RM</span>
                {formik.errors.other_item_price && formik.touched.other_item_price && (
                  <p className=" text-danger">{formik.errors.other_item_price}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex gap-2  mt-5 mb-2">
          <input type="checkbox" name="isMoreRanges" id="isMoreRanges" className="mt-1" />
          <span className="">Set more range of rates</span>
        </div>
        <div className="d-flex gap-2 mb-2">
          <input type="checkbox" name="isCod" id="isCod" className="mt-1" />
          <span className="">Enable ‘Cash on Delivery’ method</span>
        </div>
        <div className="d-flex gap-2 mb-2">
          <input type="checkbox" name="isFreeShipping" id="isFreeShipping" className="mt-1" />
          <span className="">Enable free shipping</span>
        </div>
        <div className="d-flex gap-2 mb-2">
          <input type="checkbox" name="isHandlingFee" id="isHandlingFee" className="mt-1" />
          <span className="">Handling Fee</span>
        </div>
        <div className="my-5 text-end">
          <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setIsReadonly(true)}>Cancel</button>
          <button type="submit" disabled={formik.isSubmitting || isReadonly} className="btn btn-primary px-3 ms-3">Save</button>
        </div>
      </form>
    </div>
  );
}

export default ShippingTab;