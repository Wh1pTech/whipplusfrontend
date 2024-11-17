import React, { useEffect, useState } from "react";
import PhoneInput from "react-phone-input-2";
import { useFormik } from "formik";
import * as yup from "yup";
import { AddBillingAction, ViewBillingAction } from "@/components/actions";
import Select from "react-select";
import { Router } from "next/router";
import { ClassicEditor, Heading, Bold, FontSize, Font, Essentials, Italic, Paragraph, Link, List } from 'ckeditor5';
import { CKEditor } from '@ckeditor/ckeditor5-react';

import 'ckeditor5/ckeditor5.css';

const countryInitials = {
  us: 'US',
  in: 'IN',
};
const options = [
  { value: 'sole_proprietorship', label: 'Sole Proprietorship' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'limited_liability_company', label: 'Limited Liability Company' },
];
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
  images: yup.array().min(1).required("Atleast 1 image is required"),
  description: yup.string().required('Description is a required field'),
  price: yup.string().required('Price is a required field')
});

function ProductAdd() {
  const [isReadonly, setIsReadonly] = useState(true);
  const [billingData, setBillingData] = useState({});
  const token = localStorage.getItem('auth_token');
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

  useEffect(() => {
    if (token) {
      ViewBillingAction((response, err) => {
        if (response) {
          setBillingData(response.data);
        } else {
          console.log(err);
        }
      });
    }
  }, [token]);

  const formik = useFormik({
    initialValues: {
      title: billingData && billingData.title ? billingData.title : "",
      sku: billingData && billingData.sku ? billingData.sku : "",
      // platform_type: billingData && billingData.platform_type ? billingData.platform_type : "",
      images: billingData && billingData.images ? billingData.images : "",
      category: billingData && billingData.category ? billingData.category : "",
      description: billingData && billingData.description ? billingData.description : "",
      price: billingData && billingData.price ? billingData.price : "",
    },
    enableReinitialize: true,
    validationSchema: schema,
    onSubmit: (values, actions) => {
      let payload = values;
      actions.setSubmitting(true);
      AddBillingAction(payload, (response, err) => {
        if (response) {
          actions.setSubmitting(false);
          setIsReadonly(!isReadonly);
        } else {
          console.log(err);
        }
      });

    }
  });

  const handleOnChange = (value, country, field) => {
    formik.setFieldValue(field, value)
    setInitials((prevState) => ({
      ...prevState,
      [field]: countryInitials[country.countryCode] || country.countryCode.toUpperCase(),
    }));
    setCountryCode((prevState) => ({
      ...prevState,
      [field]: country.countryCode || country.countryCode.toUpperCase(),
    }));
  };

  return (
    <div>
      <div className='d-flex flex-row column-gap-2'>
        <button className='btn btn-danger m-3 ' onClick={() => Router.push('/product?tab=product')}> <i class="bi bi-arrow-left mx-1"></i>Back</button>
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
              <button className="btn btn- border bg-white p-2 px-3 fs-14 " onClick={() => Router.push('/product?tab=product')}>Cancel</button>
              <button className="btn btn-primary border p-2 px-3 fs-14 " onClick={() => formik.handleSubmit} >Save</button>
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
                class={`form-control p-2 ${formik.errors.platform_type && formik.touched.platform_type && "error"}`}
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
              <input type="text" name="title" value={formik.values.title} class={`form-control p-2 ${formik.errors.title && formik.touched.title && "error"}`} id="title" placeholder="ABC Enterprise" onChange={formik.handleChange} />
              {formik.errors.title && formik.touched.title && (
                <p className=" text-danger">{formik.errors.title}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="sku" className="col-sm-3 col-form-label fs-14">SKU</label>
            <div className="col-sm-6">
              <input type="text" name="sku" value={formik.values.sku} class={`form-control p-2 ${formik.errors.sku && formik.touched.sku && "error"}`} id="sku" placeholder="Insert SKU" onChange={formik.handleChange} />
              {formik.errors.sku && formik.touched.sku && (
                <p className=" text-danger">{formik.errors.sku}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="category" className="col-sm-3 col-form-label fs-14">Category</label>
            <div className="col-sm-6">
              <Select
                type="text"
                styles={customStyles}
                name="category"
                is
                class={`form-control p-2 ${formik.errors.category && formik.touched.category && "error"}`}
                id="category"

                placeholder="Select or add new category"
                defaultValue={options.filter((item => item.value === formik.values.category))}
                value={options.filter((item => item.value === formik.values.category))}
                onChange={(e) => formik.setFieldValue('category', e.value)}
                options={options}
              />
              {formik.errors.category && formik.touched.category && (
                <p className=" text-danger">{formik.errors.category}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="email" className="col-sm-3 col-form-label fs-14">Product Photo</label>
            <div className="col-sm-6">

              {formik.errors.images && formik.touched.images && (
                <p className=" text-danger">{formik.errors.images}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="description" className="col-sm-3 col-form-label fs-14">Description<p className="text-wrap  fs-14 fw-normal">Write a short description about the <br /> product</p></label>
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
                data={formik?.values?.description || ""}
                onChange={(event, editor) => {
                  const content = editor.getData();
                  const trimmedContent = content.length > 500 ? content.slice(0, 500) : content;
                  if (content.length > 500) {
                    // Limit content to 500 characters by setting it back to 500
                    editor.setData(content.slice(0, 500));
                  } else {
                    // Update Formik with the current editor content
                    formik.setFieldValue('description', content);
                  }
                }}
              />
              {console.log("******formik .values", formik.values.description)}
              <p className="text-lightgray mb-0 fs-14">{Number(500) - formik.values.description.length} characters left</p>

              {formik.errors.description && formik.touched.description && (
                <p className=" text-danger">{formik.errors.description}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="contact_number" className="col-sm-3 col-form-label fs-14">Contact Number</label>
            <div className="col-sm-6">
              <PhoneInput

                country={countryCode['contact_number']}
                containerclassName="custom-phone-input"
                enableAreaCodes={true}
                name="contact_number"
                id="contact_number"
                placeholder="Contact Number"
                disableCountryCode={false}
                countryCodeEditable={false}
                value={formik.values.contact_number}
                onChange={(value, country) => handleOnChange(value, country, "contact_number")}
                inputClass={` custom-phone-input form-control w-100 ${formik.errors.contact_number && formik.touched.contact_number && "error"}`}
                dropdownclassName=" border border-end-0"
              >
              </PhoneInput>
              <span className="selected-flag  country">{initials['contact_number']} <i className="bi bi-chevron-down "></i></span>
              {formik.errors.contact_number && formik.touched.contact_number && (
                <p className=" text-danger">{formik.errors.contact_number}</p>
              )}
            </div>
          </div>

          <div className="my-5 text-end">
            <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => setIsReadonly(true)}>Cancel</button>
            <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
          </div>
        </form>
      </div >
    </div >
  )
}

export default ProductAdd;