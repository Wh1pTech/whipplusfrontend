
import React, { useEffect, useRef, useState } from "react";
import { useFormik, FieldArray, Field, FormikProvider, ErrorMessage } from "formik";
import * as yup from "yup";
import UploadCsvModal from "@/components/modals/UploadCsvModal";
import { CreatePostCodesAction, deletePostCodeAction, updatePostCodesAction, viewAvailablePincodesAction } from "@/components/actions/DocumentActions";
import { confirmAlert } from 'react-confirm-alert';
import ReactPaginate from 'react-paginate';
import ZipCodeForm from "../zipcode-form";
import { CountryOptions, locationsOption } from "@/components/constants/AppConstant";
import Select from "react-select";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',
    borderColor: '#e5e5e5'

  }),
};

const schema = yup.object().shape({
  region: yup.string().required('Name is a required field'),
  zipcode: yup.string().required('PostCode is required'),
  country: yup.string().required('Country is required')
});

function PostCodeTab() {
  const [postCodeData, setPostCodeData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const [showInput, setShowInput] = useState(true);
  const [pageSize, setPageSize] = useState(1);
  const [perPageSize, setPerPageSize] = useState(500);
  const [totalItems, setTotalItems] = useState(0);
  const [region, setRegion] = useState("west_malaysia");
  const user = useSelector(state => state.data.user);
  const pageCount = Math.ceil(totalItems / perPageSize);
  const getShippingCodes = () => {
    setLoading(true);
    let payload = {
      page: pageSize,
      per_page: perPageSize,
      region: region,
    };
    viewAvailablePincodesAction(payload, (response, err) => {
      if (response) {
        if (payload.page === 1) {
          setPostCodeData(response.data);
        } else {
          setPostCodeData([...postCodeData, ...response.data]);
        }
        setLoading(false);
        setTotalItems(response.pagination.total);
      } else {
        console.log(err);
      }
    });
  }
  useEffect(() => {
    setPageSize(1);
    getShippingCodes();
  }, [region]);
  useEffect(() => {
    if (token) {
      getShippingCodes();
    }
  }, [pageSize, token]);


  const formik_Pincode = useFormik({
    initialValues: {
      zipcode: '',
      region: '',
      country: ''
      // email: postCodeData && postCodeData.email ? postCodeData.email : "",
    },
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = {
        zipcode: values.zipcode,
        region: values.region,
        country: values.country
      };
      actions.setSubmitting(true);
      CreatePostCodesAction(payload, (response, err) => {
        if (response) {
          actions.setSubmitting(false);
          setShowInput(false);
          actions.resetForm({
            zipcode: '',
            region: '',
            country: ''
          })
          getShippingCodes();
        } else {
          console.log(err);
        }
      });

    }
  });


  const handlePageClick = (event) => {
    setPageSize(Number(event.selected + 1));
  };

  return (
    <div>
      <div className="d-flex flex-row align-items-center">
        <div>
          <h3 className="fs-18">Postcode</h3>
        </div>
        {UserRolePermission(user) && <div className="ms-auto d-flex">
          <div className=" fs-4 my-auto">
            <i className="bi bi-upload me-3 cursor-pointer" data-bs-toggle="modal" data-bs-target="#uploadCsvModal"></i>
          </div>
          <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setShowInput(!showInput)}><i className="bi bi-plus-lg me-2"></i>Add</button>
        </div>}
      </div>
      {showInput && UserRolePermission(user) && <><hr className="py-2" />
        <form onSubmit={formik_Pincode.handleSubmit}>
          <div className="mb-3 row row-gap-2">
            <div className="col-sm-6 gap-2">
              <div>
                <label>Name</label>
                <Select
                  type="text"
                  styles={customStyles}
                  name="region"
                  className={`${formik_Pincode.errors.region && formik_Pincode.touched.region && "error"}`}
                  id="region"
                  placeholder="Select  name"
                  value={locationsOption.find(option => option.value === formik_Pincode.values.region)}
                  onChange={(e) => {
                    formik_Pincode.setFieldValue('region', e.value)
                  }}
                  options={locationsOption}
                />
                {formik_Pincode.errors.region && formik_Pincode.touched.region && (
                  <p className=" text-danger">{formik_Pincode.errors.region}</p>
                )}
              </div>
              <div>
                <label>Postcode</label>
                <input type="text" name="zipcode" value={formik_Pincode.values.zipcode} id="zipcode" className='form-control p-2' onChange={formik_Pincode.handleChange} />
                {formik_Pincode.errors.zipcode && formik_Pincode.touched.zipcode && (
                  <p className=" text-danger">{formik_Pincode.errors.zipcode}</p>
                )}
              </div>
              <div>
                <label>Country</label>
                <Select
                  type="text"
                  styles={customStyles}
                  name="country"
                  className={`${formik_Pincode.errors.country && formik_Pincode.touched.country && "error"}`}
                  id="country"
                  placeholder="Select  name"
                  value={CountryOptions.find(option => option.value === formik_Pincode.values.country)}
                  onChange={(e) => {
                    formik_Pincode.setFieldValue('country', e.value)
                  }}
                  options={CountryOptions}
                />
                {formik_Pincode.errors.country && formik_Pincode.touched.country && (
                  <p className=" text-danger">{formik_Pincode.errors.country}</p>
                )}
              </div>
              <div className="text-end mt-3">
                <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setShowInput(false)}>Cancel</button>
                <button type="submit" disabled={formik_Pincode.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
              </div>
            </div>
          </div>
        </form>
      </>}
      <hr className="py-2" />


      <div className="mb-3 row row-gap-2">
        {loading ?
          <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
            <span className="visually-hidden">Loading...</span>
          </div></div> : <div className="">
            <ul className="nav nav-pills  nav-fill mb-4">
              {locationsOption.map((area) => {
                if (area.value === "west_malaysia") {
                  return <li className="nav-item"
                    onClick={() => { setRegion(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "west_malaysia" && "active"}`}>West Malaysia</div>
                  </li>
                } else if (area.value === "east_malaysia") {
                  return <li className="nav-item"
                    onClick={() => { setRegion(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "east_malaysia" && "active"}`}>East Malaysia</div>
                  </li>
                } else if (area.value === "singapore") {
                  return <li className="nav-item"
                    onClick={() => { setRegion(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "singapore" && "active"}`}>Singapore</div>
                  </li>
                } else {
                  return <li className="nav-item"
                    onClick={() => { setRegion(area.value); }}>
                    <div className={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${region === "philippines" && "active"}`}>Philippines</div>
                  </li>
                }
              })}
            </ul>
            <div className="d-flex flex-row row-gap-2 flex-wrap">
              {postCodeData && postCodeData.length > 0 && postCodeData.map((code) => {
                return <div className="flex-fill"> <ZipCodeForm updatePostCode={() => getShippingCodes()} code={code} />
                </div>
              })}
            </div>



          </div>}
        {pageCount > 1 && <div className="d-flex mt-3 justify-content-end">
          <ReactPaginate
            breakLabel="..."
            onPageChange={handlePageClick}
            pageRangeDisplayed={3}
            pageCount={pageCount}
            renderOnZeroPageCount={null}
            containerClassName={"pagination"}
            pageClassName={"page-item"}
            pageLinkClassName={"page-link"}
            previousClassName={"page-item"}
            previousLinkClassName={"page-link"}
            nextClassName={"page-item"}
            nextLinkClassName={"page-link"}
            breakClassName={"page-item"}
            breakLinkClassName={"page-link"}
            activeClassName={"active"}
            previousLabel={<i className="bi bi-caret-left"></i>}
            nextLabel={<i className="bi bi-caret-right"></i>}
          />
        </div>}
      </div>


      <UploadCsvModal updatePostCode={() => getShippingCodes()} sizes={Number(perPageSize)} />
    </div >
  );
}

export default PostCodeTab;