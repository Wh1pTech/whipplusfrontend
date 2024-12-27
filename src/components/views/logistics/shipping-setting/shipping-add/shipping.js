
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { getBillingAction, UpdateUserBillingAction } from "@/components/actions";
import Router from "next/router";


const schema = yup.object().shape({
  // name: yup.string().required('Business name is a required field'),
  // photo: yup.array().min(1, "Please upload atleast one Image").max(1, 'Only one image can be uploaded'),


});

function ShippingAdd() {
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
  const redirectUrl = () => {
    Router.push('/logistics/settings?tab=other-settings&subTab=weight')
  }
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
      // createShippingRatesAction({ ...payload, id: shippingData.id }, (response, err) => {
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

  const onTableChange = (type, newState) => {
    if (Number(newState.page) === 0) {
      newState.page = Number(newState.page) + 1
    }
    setPage(newState.page);
    setSizePerPage(newState.sizePerPage);
    let data = { ...newState };
    data.per_page = newState.sizePerPage;
    delete data.data;
    setTableState(data);
    loadData(data);
  }
  const pageListRenderer = ({ pages, onPageChange }) => {
    let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');

    const currentPage = pages.find(p => p?.active)?.page;
    const totalPages = Math.ceil(total / sizePerPage);


    const renderPages = () => {
      if (totalPages > 3) {
        pageWithoutIndication.splice(Math.floor(pageWithoutIndication.length / 2), 0, {
          page: null, active: false, disabled: true, title: '...'
        });
      }

      return pageWithoutIndication.map((p, index) => (
        <button
          key={index}
          style={{
            backgroundColor: p?.active ? '#FFD6DF' : '',
          }}
          className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
          onClick={() => onPageChange(p.page)}
          disabled={p.disabled}
        >
          {p.title}
        </button>
      ));
    };



    return (
      <table className='' >
        <tbody>
          <tr className="d-flex justify-content-between p-2  align-items-center ">
            <td>
              <button
                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                onClick={() => {
                  let num = pages.find(p => p?.active).page;
                  if (num > 1) onPageChange(num - 1);
                }}
                disabled={currentPage === 1}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Previous
              </button>
            </td>
            <td>
              <div className="mx-3">
                {renderPages()}
              </div>
            </td>
            <td>
              <button
                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                onClick={() => {
                  let num = pages.find(p => p.active).page;
                  if (num < totalPages) onPageChange(num + 1);
                }}
                disabled={currentPage === totalPages}
              >
                Next
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    );
  };



  return (
    <div>
      <form onSubmit={formik.handleSubmit}>
        <div className="d-flex flex-row align-items-center">
          <div>
            <h3 className="fs-18">Based on Weight </h3>
          </div>
          {/* <div className="ms-auto">
            {isReadonly && <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setIsReadonly(!isReadonly)}><i className="bi bi-pencil me-2"></i>Edit</button>}
          </div> */}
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
                <input type="number" readOnly={isReadonly} name="first_item_weight" value={Math.ceil(formik.values.first_item_weight)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.first_item_weight && formik.touched.first_item_weight && "error"}`} id="first_item_weight" placeholder="1 Kg" />
                {formik.errors.first_item_weight && formik.touched.first_item_weight && (
                  <p className=" text-danger">{formik.errors.first_item_weight}</p>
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
                <input type="number" readOnly={isReadonly} name="other_item_weight" value={Math.ceil(formik.values.other_item_weight)} onChange={formik.handleChange} className={`form-control p-2 ${formik.errors.other_item_weight && formik.touched.other_item_weight && "error"}`} id="other_item_weight" placeholder="1 Kg" />
                {formik.errors.other_item_weight && formik.touched.other_item_weight && (
                  <p className=" text-danger">{formik.errors.other_item_weight}</p>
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

export default ShippingAdd;