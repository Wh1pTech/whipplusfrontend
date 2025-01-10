
import React, { useEffect, useRef, useState } from "react";
import { useFormik, FieldArray, Field, FormikProvider, ErrorMessage } from "formik";
import * as yup from "yup";
import UploadCsvModal from "@/components/modals/UploadCsvModal";
import { CreatePostCodesAction, deletePostCodeAction, updatePostCodesAction, viewAvailablePincodesAction } from "@/components/actions/DocumentActions";
import { confirmAlert } from 'react-confirm-alert';
import ReactPaginate from 'react-paginate';

const schema = yup.object().shape({
  region: yup.string().required('Name is a required field'),
  zipcode: yup.string().required('PostCode is required')
});

function PostCodeTab() {
  const [postCodeData, setPostCodeData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const [showInput, setShowInput] = useState(true);
  const [pageSize, setPageSize] = useState(1);
  const [perPageSize, setPerPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const pageCount = Math.ceil(totalItems / perPageSize);
  const getShippingCodes = () => {
    setLoading(true);
    let payload = {
      page: pageSize,
      per_page: perPageSize,
    };
    viewAvailablePincodesAction(payload, (response, err) => {
      if (response) {
        setPostCodeData(response.data);
        setLoading(false);
        setTotalItems(response.pagination.total);
      } else {
        console.log(err);
      }
    });
  }

  useEffect(() => {
    getShippingCodes();
  }, [pageSize]);

  const formik = useFormik({
    initialValues: {
      id: '',
      zipcode: '',
      region: ''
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
  const formik_Pincode = useFormik({
    initialValues: {
      zipcode: '',
      region: '',

      // email: postCodeData && postCodeData.email ? postCodeData.email : "",
    },
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = {
        zipcode: values.zipcode,
        region: values.region
      };
      actions.setSubmitting(true);
      CreatePostCodesAction(payload, (response, err) => {
        if (response) {
          actions.setSubmitting(false);
          setShowInput(false);
          actions.resetForm({
            zipcode: ''
          })
          getShippingCodes();
        } else {
          console.log(err);
        }
      });

    }
  });

  const deletePostCode = (id) => {
    confirmAlert({
      title: 'Postcode',
      message: 'Are you sure. You want to delete this postcode.',
      buttons: [
        {
          label: 'Yes',
          onClick: () =>
            deletePostCodeAction(id, (response, err) => {
              if (response) {
                getShippingCodes();
              } else {
                console.log(err);
              }
            })
        },
        {
          label: 'No',
          onClick: () => { }
        }
      ]
    });
  }
  const handlePageClick = (event) => {
    setPageSize(Number(event.selected + 1));
  };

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
          <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold" onClick={() => setShowInput(!showInput)}><i className="bi bi-plus-lg me-2"></i>Add</button>
        </div>
      </div>
      {showInput && <><hr className="py-2" />
        <form onSubmit={formik_Pincode.handleSubmit}>
          <div className="mb-3 row row-gap-2">
            <div className="col-sm-6 gap-2">
              <div>
                <label>Name</label>
                <input type="text" name="region" value={formik_Pincode.values.region} id="region" className='form-control p-2' onChange={formik_Pincode.handleChange} />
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
              <div className="text-end mt-3">
                <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setShowInput(false)}>Cancel</button>
                <button type="submit" disabled={formik_Pincode.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
              </div>
            </div>
          </div>
        </form>
      </>}
      <hr className="py-2" />

      <form onSubmit={formik.handleSubmit}>
        <div className="mb-3 row row-gap-2">
          {loading ?
            <div className="text-center p-5"><div className="spinner-border text-primary mx-auto" role="status">
              <span className="visually-hidden">Loading...</span>
            </div></div> : <>
              {postCodeData && postCodeData.length > 0 && postCodeData.map((code) =>
                <div className="col-md-3 d-flex gap-2">
                  <div>
                    <div className="mb-2">
                      <input type="text" name="region" defaultValue={code.region} id="zipcode" className='form-control p-2' onChange={(e) => { formik.setFieldValue('region', e.target.value); formik.setFieldValue('id', code.id) }} />
                    </div>
                    <div className="mb-5">
                      <input type="text" name="zipcode" defaultValue={code.zipcode} id="zipcode" className='form-control p-2 ' onChange={(e) => { formik.setFieldValue('zipcode', e.target.value); formik.setFieldValue('id', code.id) }} />
                    </div>

                  </div>
                  <i type="submit" onClick={formik.handleSubmit} class="bi text-success  bi-check-square-fill fs-3 my-auto"></i>
                  <i type="button" class="bi text-primary   bi-trash3-fill fs-3 my-auto" onClick={() => deletePostCode(code.id)}></i>

                </div>
              )}

            </>}
          <div className="d-flex mt-3 justify-content-end">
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
              previousLabel={<i class="bi bi-caret-left"></i>}
              nextLabel={<i class="bi bi-caret-right"></i>}
            />
          </div>
        </div>

      </form >
      <UploadCsvModal updatePostCode={() => getShippingCodes()} sizes={Number(perPageSize)} />
    </div >
  );
}

export default PostCodeTab;