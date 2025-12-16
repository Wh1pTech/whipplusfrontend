import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { CreateProductAction, getCategories, UpdateProductAction, ViewBillingAction, ViewProductAction } from "@/components/actions";
import Select from "react-select";
import Router, { useRouter } from "next/router";
import { ClassicEditor, Heading, Bold, FontSize, Essentials, Italic, Paragraph, Link, List } from 'ckeditor5';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import { partnerTypeOptions } from "@/components/constants/AppConstant";
import { toast } from "react-toastify";

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',  // You can modify the height here

  }),
};
const schema = yup.object().shape({
  title: yup.string().required('Product name is a required field'),
  sku: yup.string().required('SKU is a required field'),
  // platform_type: yup.string().required('Platform  type is a required field'),
  category: yup.array().min(1).required("Select atleast 1 category"),
  // length: yup.number().required('Length is a required field'),
  // width: yup.number().required('Width is a required field'),
  // height: yup.number().required('Height is a required field'),
  // photo: yup.array().min(1, "Please upload atleast one Image"),
  // summary: yup.string().max(500, "Maximum 500 characters allowed").required('Description is a required field'),
});

function ProductAdd() {

  const router = useRouter();
  const pathName = router.asPath;
  let slug = router.query.slug;
  const fileInputRef = useRef(null);
  const [options, setOptions] = useState([]);
  const [preview, setPreview] = useState([]);
  const [selectedfiles, setSelectedfiles] = useState();
  const [imageUrl, setImageUrl] = useState([]);
  const [productData, setProductData] = useState({});
  const token = localStorage.getItem('auth_token');
  const [listOfMerchant, setListOfMerchant] = useState([]);
  const [countryCode, setCountryCode] = useState({
    whatsapp_number: 'us',
    contact_number: 'us',
    mobile_number: 'us'
  }); // Default country code
  const [initials, setInitials] = useState({
    whatsapp_number: 'US',
    contact_number: 'US',
    mobile_number: 'US'
  }
  );

  const handleDivClick = () => {
    fileInputRef.current.click();
  };

  useEffect(() => {
    if (options?.length > 0) {
      options.filter((item => item.value === formik.values.platform_type))
    }
  }, options)
  useEffect(() => {
    if (slug && token) {
      ViewProductAction(slug, (response, err) => {
        if (response) {
          setProductData(response.product_detail);
        } else {
          console.log(err);
        }
      });
    }
  }, [slug, token]);

  useEffect(() => {
    if (token) {
      getCategories({ perPage: 10000, page: 1 }, (response, err) => {
        if (response) {
          setOptions([
            ...response?.categories.map(category => {
              return {
                value: category.id,
                label: category.title,
              }
            }
            )
          ]);
        }
      })
    }
  }, [token]);


  const formik = useFormik({
    initialValues: {
      title: productData && productData.title ? productData.title : "",
      sku: productData && productData.sku ? productData.sku : "",
      // platform_type: productData && productData.platform_type ? productData.platform_type : "",
      photo: productData?.image_url ? [productData.image_url] : [],
      category: productData?.categories?.map(el => ({ value: el?.id, label: el?.title })) || [],
      summary: productData && productData.summary ? productData.summary : "",
      status: productData && productData.status ? productData.status : "active",
      price: productData && productData.price ? productData.price : 0,
      length: productData && productData.length ? productData.length : 0,
      width: productData && productData.width ? productData.width : 0,
      height: productData && productData.height ? productData.height : 0,
      partner_type: productData && productData.partner_type ? partnerTypeOptions.find(option => option?.value == productData.partner_type)?.value : 0,
      merchant: productData?.branches?.map(el => ({ value: el?.id, label: el?.business_name })) || [],
      condition_id: 1,
      special_price: productData?.special_price ? productData.special_price : 0
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {

      const { photo, merchant, category, ...payload } = values;

      let cat = [];
      let mer = [];
      for (let items of category) {
        cat.push(items.value)
      }
      for (let items of merchant) {
        mer.push(items.value)
      }
      payload.category = cat;
      payload.merchant = mer;

      actions.setSubmitting(true);
      if (slug) {

        payload.id = productData.id;
        UpdateProductAction(payload, selectedfiles, (response, err) => {
          actions.setSubmitting(false);
          if (response) {
            redirectUrl();
          } else {
            if (err && err.response && err.response.data && err.response.data.errors) {
              Object.keys(err.response.data.errors).forEach(key => {
                formik.setFieldError(key, err.response.data.errors[key]);
              });
            }
          }
        })
      } else {

        CreateProductAction(payload, selectedfiles, (response, err) => {
          actions.setSubmitting(false);
          if (response) {
            redirectUrl();
          } else {
            if (err && err.response && err.response.data && err.response.data.errors) {
              Object.keys(err.response.data.errors).forEach(key => {
                formik.setFieldError(key, err.response.data.errors[key]);
              });
            }
          }
        })
      }


    }
  });
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedfiles(file);
      // setSelectedfiles([...selectedfiles, file])
      if (file.size > 2000000) {
        formik.setFieldError('photo', 'File size should not exceed 2MB');
        toast.error('File size should not exceed 2MB');
        return false;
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

  const redirectUrl = () => {
    if (pathName.match('/logistics')) {
      Router.push('/logistics/product?tab=product')
    } else {
      Router.push('/product?tab=product')
    }
  }

  useEffect(() => {
    if (formik.values.partner_type) {
      let payload = {
        per_page: 10000,
        page: 1,
        partner_type: formik.values.partner_type
      }
      ViewBillingAction(payload, (response, err) => {
        if (response) {
          let merchant = []
          response.data.data.map(item => {
            merchant.push({
              value: item.id,
              label: item.business_name
            })
          })
          setListOfMerchant(merchant)
        }
      })
    }
  }, [formik.values.partner_type])
  return (
    <div>
      <div className='d-flex flex-row column-gap-2'>
        <button className='btn btn-danger m-3 ' onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
        <p className='my-auto fs-18 fw-semibold'>Add Product</p>
      </div>

      <div className="container px-3">
        <form onSubmit={formik.handleSubmit}>
          <div className="d-flex flex-row align-items-center">
            <div>
              <h3 className="fs-18">Product info </h3>
              <p className="fs-14 text-lightgray mb-0">Update product photo and details here.</p>
            </div>
            <div className="ms-auto d-flex flex-row flex-wrap gap-2 mb-auto">
              <button type="button" className="btn btn- border bg-white p-2 px-3 fs-14 " onClick={() => redirectUrl()}>Cancel</button>
              <button type="submit" className="btn btn-primary border p-2 px-3 fs-14 " disabled={formik.isSubmitting} onClick={() => formik.handleSubmit} >Save</button>
            </div>
          </div>
          <hr className="py-2" />
          {/* <div className="mb-3 row">
            <label htmlFor="platform_type" className="col-sm-3 col-form-label fs-14">Select Platform</label>
            <div className="col-sm-6">
              <Select
                type="text"
                styles={customStyles}
                name="platform_type"
                is
                className={`form-control p-2 ${formik.errors.platform_type && formik.touched.platform_type && "error"}`}
                id="platform_type"

                placeholder="Business type"
                defaultValue={options.filter((item => item.value === formik.values.platform_type))}
                value={options.filter((item => item.value === formik.values.platform_type))}
                onChange={(e) => formik.setFieldValue('platform_type', e.value)}
                options={options}
              />
              {formik.errors.platform_type && formik.touched.platform_type && (
                <p className=" text-danger">{formik.errors.platform_type}</p>
              )}
            </div>
          </div> */}
          <div className="mb-3 row">
            <label htmlFor="title" className="col-sm-3 col-form-label  fs-14">Product Name</label>
            <div className="col-sm-6">
              <input type="text" name="title" value={formik.values.title} className={`form-control p-2 ${formik.errors.title && formik.touched.title && "error"}`} id="title" placeholder="ABC Enterprise" onChange={formik.handleChange} />
              {formik.errors.title && formik.touched.title && (
                <p className=" text-danger">{formik.errors.title}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="length" className="col-sm-3 col-form-label fs-14">Length</label>
            <div className="col-sm-6">
              <input type="text" name="length" value={formik.values.length} className={`form-control p-2 ${formik.errors.length && formik.touched.length && "error"}`} id="length" placeholder="Insert length" onChange={formik.handleChange} />
              {formik.errors.length && formik.touched.length && (
                <p className=" text-danger">{formik.errors.length}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="width" className="col-sm-3 col-form-label fs-14">Width</label>
            <div className="col-sm-6">
              <input type="text" name="width" value={formik.values.width} className={`form-control p-2 ${formik.errors.width && formik.touched.width && "error"}`} id="width" placeholder="Insert width" onChange={formik.handleChange} />
              {formik.errors.width && formik.touched.width && (
                <p className=" text-danger">{formik.errors.width}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="height" className="col-sm-3 col-form-label fs-14">Height</label>
            <div className="col-sm-6">
              <input type="text" name="height" value={formik.values.height} className={`form-control p-2 ${formik.errors.height && formik.touched.height && "error"}`} id="height" placeholder="Insert height" onChange={formik.handleChange} />
              {formik.errors.height && formik.touched.height && (
                <p className=" text-danger">{formik.errors.height}</p>
              )}
            </div>
          </div>


          <div className="mb-3 row">
            <label htmlFor="sku" className="col-sm-3 col-form-label fs-14">SKU</label>
            <div className="col-sm-6">
              <input type="text" name="sku" value={formik.values.sku} className={`form-control p-2 ${formik.errors.sku && formik.touched.sku && "error"}`} id="sku" placeholder="Insert SKU" onChange={formik.handleChange} />
              {formik.errors.sku && formik.touched.sku && (
                <p className=" text-danger">{formik.errors.sku}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="sku" className="col-sm-3 col-form-label fs-14">Status</label>
            <div className="col-sm-6">
              <select className="form-control" id="status" name="status" onChange={formik.handleChange} value={formik.values.status}>
                <option defaultChecked value="active" selected={formik.values.status == "active"}>Active</option>
                <option value="inactive" selected={formik.values.status == "inactive"}>Inactive</option>
              </select>
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="category" className="col-sm-3 col-form-label fs-14">Category</label>
            <div className="col-sm-6">
              <Select
                type="text"
                styles={customStyles}
                name="category"
                className={` ${formik.errors.category && formik.touched.category && "error"}`}
                id="category"
                isMulti
                isSearchable
                placeholder="Select or add new category"
                value={formik.values.category}
                onChange={(e) =>
                  formik.setFieldValue('category', e)
                }
                options={options}
              />
              {formik.errors.category && formik.touched.category && (
                <p className=" text-danger">{formik.errors.category}</p>
              )}
            </div>
          </div>
          <div className=' row  mb-3'>
            <label htmlFor="partner_type" className='col-sm-3 col-form-label fs-14'>Partner</label>
            <div className='col-sm-6'>
              <Select
                type="text"
                styles={customStyles}
                name="partner_type"
                className={`  ${formik.errors.partner_type && formik.touched.partner_type && "error"}`}
                id="partner_type"
                placeholder="select partner"
                value={
                  partnerTypeOptions.find(option => option?.value == formik.values?.partner_type)
                }
                onChange={(e) => {
                  formik.setFieldValue('partner_type', e?.value);
                  formik.setFieldValue('merchant', []);
                }}
                options={partnerTypeOptions}
              />
              {formik.errors.partner_type && formik.touched.partner_type && (
                <span className=" text-danger">{formik.errors.partner_type}</span>
              )}
            </div>
          </div>
          {formik.values.partner_type && formik.values.partner_type != 0 ? <div className=' row  mb-3'>
            <label htmlFor="merchant" className='col-sm-3 col-form-label fs-14'>Merchant</label>
            <div className='col-sm-6'>
              <Select
                type="text"
                styles={customStyles}
                name="merchant"
                className={`  ${formik.errors.merchant && formik.touched.merchant && "error"}`}
                id="merchant"
                placeholder="select merchant"
                isSearchable
                isMulti
                value={formik.values.merchant}
                onChange={(e) => {
                  formik.setFieldValue('merchant', e)
                }}
                options={listOfMerchant}
              />
              {formik.errors.merchant && formik.touched.merchant && (
                <span className=" text-danger">{formik.errors.merchant}</span>
              )}
            </div>
          </div> : null}
          {formik.values.merchant.length > 0 ? <div className="mb-3 row">
            <label htmlFor="special_price" className="col-sm-3 col-form-label fs-14">Merchant Special Price</label>
            <div className="col-sm-6">
              <input type="number" name="special_price" value={formik.values.special_price} className={`form-control p-2 price-field ${formik.errors.special_price && formik.touched.special_price && "error"}`} id="special_price" placeholder="Insert merchant special price" onChange={formik.handleChange} />
              <span className="selected-flag  country">RM</span>
              {formik.errors.special_price && formik.touched.special_price && (
                <p className=" text-danger">{formik.errors.special_price}</p>
              )}
            </div>
          </div> : null}
          <div className="mb-3 row">
            <label htmlFor="photo" className="col-sm-3 col-form-label fs-14">Product Photo</label>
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
          <div className="mb-3 row">
            <label htmlFor="summary" className="col-sm-3 col-form-label fs-14">Description<p className="text-wrap  fs-14 fw-normal">Write a short description about the <br /> product</p></label>
            <div className="col-sm-6">
              <CKEditor
                editor={ClassicEditor}

                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                }}
                config={{

                  plugins: [Essentials, Heading, FontSize, Bold, Italic, Paragraph, Link, List],
                  placeholder: "Enter Product Description",
                  toolbar: [
                    'heading', 'fontSize', 'bold', 'italic', '|',
                    'link', 'numberedList', 'bulletedList'
                  ],
                  heading: {
                    options: [
                      { model: 'paragraph', title: 'Normal Text', class: 'ck-heading_paragraph' },
                      { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                      { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                      { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
                      { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
                      { model: 'heading5', view: 'h5', title: 'Heading 5', class: 'ck-heading_heading5' },
                      { model: 'heading6', view: 'h6', title: 'Heading 6', class: 'ck-heading_heading6' }
                    ]
                  }
                }}
                data={formik?.values?.summary || ""}
                onChange={(event, editor) => {
                  const content = editor.getData();
                  formik.setFieldValue('summary', content);
                  // if (content.length > 500) {
                  //   // Limit content to 500 characters by setting it back to 500
                  //   editor.setData(content.slice(0, 500));
                  // } else {
                  //   // Update Formik with the current editor content
                  //   formik.setFieldValue('summary', content);
                  // }
                }}
              />
              <p className="text-lightgray mb-0 fs-14">{Number(500) - formik.values.summary.length} characters left</p>

              {formik.errors.summary && formik.touched.summary && (
                <p className=" text-danger">{formik.errors.summary}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="contact_number" className="col-sm-3 col-form-label fs-14">Flat Fee</label>
            <div className="col-sm-6">
              <input type="text" name="price" value={formik.values.price} className={`form-control p-2 price-field ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="Insert price" onChange={formik.handleChange} />
              <span className="selected-flag  country">RM</span>
              {formik.errors.price && formik.touched.price && (
                <p className=" text-danger">{formik.errors.price}</p>
              )}
            </div>
          </div>

          <div className="my-5 text-end">
            <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => redirectUrl()}>Cancel</button>
            <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3" onClick={() => formik.handleSubmit}>
              {formik.isSubmitting ? 'Loading...' : 'Save'}
            </button>
          </div>
        </form>
      </div >
    </div >
  )
}

export default ProductAdd;