import { addDiscount, getDiscount, updateDiscount, ViewBillingAction, ViewProductsAction } from '@/components/actions';
import { useFormik } from 'formik'
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { partnerTypeOptions } from "@/components/constants/AppConstant";
import Select from "react-select";
import DiscountFormSkeleton from '@/components/loaders/DiscountFormSkeleton';
import * as Yup from 'yup'

const customStyles = {
  control: (styles) => ({
    ...styles,
    minHeight: '42px',  // You can modify the height here
  }),
};

const schema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  status: Yup.boolean().required('Status is required'),
  type: Yup.string().required('Type is required'),
  description: Yup.string(),
  // branches: Yup.array().of(Yup.number().required('Branch is required')).nullable(),
  // products: Yup.array().of(Yup.number().required('Product is required')).nullable(),
  partner_type: Yup.number().required('Partner type is required'),
  isDiscountProduct: Yup.number().required('Is discount product is required'),
  value: Yup.string().when('type', {
    is: 'percentage',
    then: () => Yup.number().min(1, "Please enter value greater than 0").max(100, "Please enter value less than 100").required('Required'),
    otherwise: () => Yup.number().required('Required')
  }),

});



const DiscountAdd = () => {
  const router = useRouter();
  const query = router.query;
  const pathName = router.asPath;
  const token = localStorage.getItem('auth_token');
  const [listOfBranches, setListOfBranches] = useState([]);
  const [listOfProducts, setListOfProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const formik = useFormik({
    initialValues: {
      name: '',
      value: 0,
      status: true,
      description: '',
      type: 'percentage',
      branches: [],
      products: [],
      partner_type: 0,
      isDiscountProduct: 1,
    },
    validationSchema: schema,
    onSubmit: values => {
      const { branches, products, ...payload } = values;

      let branchIds = [];
      let productIds = [];

      for (let item of branches) {
        branchIds.push(item.value)
      }
      for (let item of products) {
        productIds.push(item.value)
      }

      payload.discount_name = values.name;
      payload.value = values.value;
      payload.is_active = values.status;
      payload.description = values.description;
      payload.type = values.type;
      payload.branches = values.isDiscountProduct == 1 ? branchIds : [];
      payload.products = values.isDiscountProduct == 1 ? productIds : [];
      payload.partner_type = values.partner_type;
      payload.isDiscountProduct = values.isDiscountProduct;
      if (query.id) {
        updateDiscount({ id: query.id, ...payload }, (response, err) => {
          if (response) {
            formik.setSubmitting(false);
            redirectUrl();

          } else {
            formik.setSubmitting(false);
            console.log(err);
          }
        });
      } else {
        addDiscount(payload, (response, err) => {
          if (response) {
            formik.setSubmitting(false);
            redirectUrl();
          } else {
            formik.setSubmitting(false);
            console.log(err);
          }
        }
        )
      }

    }
  });


  useEffect(() => {
    if (formik.values.partner_type && formik.values.partner_type != 0) {
      setLoading(true);
      let payload = {
        per_page: 10000,
        page: 1,
        partner_type: formik.values.partner_type
      }
      ViewBillingAction(payload, (response, err) => {
        if (response) {
          let branches = []
          response.data.data.map(item => {
            branches.push({
              value: item.id,
              label: item.business_name
            })
          })
          setListOfBranches(branches)
        }
        setLoading(false);
      })
    } else {
      setListOfBranches([])
    }
  }, [formik.values.partner_type])

  useEffect(() => {
    setLoading(true);
    let payload = {
      per_page: 10000,
      page: 1
    }
    ViewProductsAction(payload, (response, err) => {
      if (response) {
        let products = []
        response.data.map(item => {
          products.push({
            value: item.id,
            label: item.title
          })
          // if (item.categories.some(category => category.is_upsell == 1)) {
   
          // }
        })
        setListOfProducts(products)
      }
      setLoading(false);
    })
  }, [])
  useEffect(() => {
    if (query.id && token) {
      setLoading(true);
      getDiscount(query.id, (response, err) => {
        if (response) {
          formik.setValues({
            name: response.discount_name,
            value: response.value,
            status: response.is_active,
            description: response.description,
            type: response.type,
            branches: response.branches?.map(el => ({ value: el?.id, label: el?.business_name })) || [],
            products: response.products?.map(el => ({ value: el?.id, label: el?.title })) || [],
            partner_type: response.partner_type,
            isDiscountProduct: typeof response.isDiscountProduct === 'boolean' ? (response.isDiscountProduct ? 1 : 0) : response.isDiscountProduct,
          });
        } else {
          console.log(err);
        }
        setLoading(false);
      });
    }
  }, [query.id, token]);


  const redirectUrl = () => {
    if (pathName.match('/logistics')) {
      Router.push('/logistics/product?tab=discount')
    } else {
      Router.push('/product?tab=discount')
    }
  };

  // Show skeleton loader while loading
  if (loading) {
    return <DiscountFormSkeleton />;
  }

  return (
    <div>
      <div className='d-flex flex-row column-gap-2'>
        <button className='btn btn-danger m-3 ' onClick={() => redirectUrl()}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
        <p className='my-auto fs-18 fw-semibold'>{query.id ? "Edit" : "Add"} Discount</p>
      </div>

      <div className="container px-3">
        <form onSubmit={formik.handleSubmit}>
          <div className="d-flex flex-row align-items-center">
            <div>
              <h3 className="fs-18">Discount info </h3>
              <p className="fs-14 text-lightgray mb-0">Update discount details here.</p>
            </div>
            <div className="ms-auto d-flex flex-row flex-wrap gap-2 mb-auto">
              <button type="button" className="btn btn- border bg-white p-2 px-3 fs-14 " onClick={() => redirectUrl()}>Cancel</button>
              <button type="submit" className="btn btn-primary border p-2 px-3 fs-14 " disabled={formik.isSubmitting} onClick={() => formik.handleSubmit} >Save</button>
            </div>
          </div>
          <hr className="py-2" />

          <div className="mb-3 row">
            <label htmlFor="name" className="col-sm-3 col-form-label fs-14">Discount Name</label>
            <div className="col-sm-6">
              <input type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter discount name" onChange={formik.handleChange} />
              {formik.errors.name && formik.touched.name && (
                <p className=" text-danger">{formik.errors.name}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="value" className="col-sm-3 col-form-label fs-14">Discount Value</label>
            <div className="col-sm-6">
              <input type="number" name="value" value={formik.values.value} className={`form-control p-2 ${formik.errors.value && formik.touched.value && "error"}`} id="value" placeholder="Enter discount value"
                onWheel={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                  }
                }}
                onChange={formik.handleChange} />
              {formik.errors.value && formik.touched.value && (
                <p className=" text-danger">{formik.errors.value}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="type" className="col-sm-3 col-form-label fs-14">Type</label>
            <div className="col-sm-6">
              <select className="form-control p-2" id="type" name="type" onChange={formik.handleChange} value={formik.values.type}>
                <option value="percentage">Percentage</option>
                <option value="amount">Amount</option>
              </select>
              {formik.errors.type && formik.touched.type && (
                <p className=" text-danger">{formik.errors.type}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="status" className="col-sm-3 col-form-label fs-14">Status</label>
            <div className="col-sm-6">
              <select className="form-control p-2" id="status" name="status" onChange={formik.handleChange} value={formik.values.status}>
                <option value={true}>Active</option>
                <option value={false}>Inactive</option>
              </select>
              {formik.errors.status && formik.touched.status && (
                <p className=" text-danger">{formik.errors.status}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="description" className="col-sm-3 col-form-label fs-14">Description</label>
            <div className="col-sm-6">
              <textarea className="form-control p-2" id="description" name="description" placeholder="Enter discount description" onChange={formik.handleChange} value={formik.values.description} rows="3" />
              {formik.errors.description && formik.touched.description && (
                <p className=" text-danger">{formik.errors.description}</p>
              )}
            </div>
          </div>

          <div className="mb-3 row">
            <label htmlFor="isDiscountProduct" className="col-sm-3 col-form-label fs-14">Is Discount Product</label>
            <div className="col-sm-6 d-flex align-items-center">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="isDiscountProduct"
                  name="isDiscountProduct"
                  checked={formik.values.isDiscountProduct == 1}
                  onChange={(e) => {
                    formik.setFieldValue('isDiscountProduct', e.target.checked ? 1 : 0);
                  }}
                />
                <label className="form-check-label ms-2" htmlFor="isDiscountProduct">
                  {formik.values.isDiscountProduct == 1 ? 'Yes' : 'No'}
                </label>
              </div>
              {formik.errors.isDiscountProduct && formik.touched.isDiscountProduct && (
                <p className=" text-danger">{formik.errors.isDiscountProduct}</p>
              )}
            </div>
          </div>

          {formik.values.isDiscountProduct == 1 && (
            <>

              <div className="mb-3 row">
                <label htmlFor="partner_type" className="col-sm-3 col-form-label fs-14">Partner Type</label>
                <div className="col-sm-6">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="partner_type"
                    className={`${formik.errors.partner_type && formik.touched.partner_type && "error"}`}
                    id="partner_type"
                    placeholder="Select partner type"
                    value={partnerTypeOptions.find(option => option?.value == formik.values?.partner_type)}
                    onChange={(e) => {
                      formik.setFieldValue('partner_type', e?.value);
                      formik.setFieldValue('branches', []);
                    }}
                    options={partnerTypeOptions}
                  />
                  {formik.errors.partner_type && formik.touched.partner_type && (
                    <p className=" text-danger">{formik.errors.partner_type}</p>
                  )}
                </div>
              </div>
              <div className="mb-3 row">
                <label htmlFor="branches" className="col-sm-3 col-form-label fs-14">Branches</label>
                <div className="col-sm-6">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="branches"
                    className={`${formik.errors.branches && formik.touched.branches && "error"}`}
                    id="branches"
                    placeholder="Select branches"
                    isSearchable
                    isMulti
                    value={formik.values.branches}
                    onChange={(e) => {
                      formik.setFieldValue('branches', e)
                    }}
                    options={listOfBranches}
                  />
                  {formik.errors.branches && formik.touched.branches && (
                    <p className=" text-danger">{formik.errors.branches}</p>
                  )}
                </div>
              </div>

              <div className="mb-3 row">
                <label htmlFor="products" className="col-sm-3 col-form-label fs-14">Products</label>
                <div className="col-sm-6">
                  <Select
                    type="text"
                    styles={customStyles}
                    name="products"
                    className={`${formik.errors.products && formik.touched.products && "error"}`}
                    id="products"
                    placeholder="Select products"
                    isSearchable
                    isMulti
                    value={formik.values.products}
                    onChange={(e) => {
                      formik.setFieldValue('products', e)
                    }}
                    options={listOfProducts}
                  />
                  {formik.errors.products && formik.touched.products && (
                    <p className=" text-danger">{formik.errors.products}</p>
                  )}
                </div>
              </div>

            </>
          )}

          <div className="my-5 text-end">
            <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle" onClick={() => redirectUrl()}>Cancel</button>
            <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3" onClick={() => formik.handleSubmit}>
              {formik.isSubmitting ? 'Loading...' : (query.id ? 'Update' : 'Save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DiscountAdd