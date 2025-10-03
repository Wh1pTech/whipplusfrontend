import { addDiscount, getDiscount, updateDiscount } from '@/components/actions';
import { useFormik } from 'formik'
import Router, { useRouter } from 'next/router';
import React, { useEffect } from 'react'
import * as Yup from 'yup'

const schema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  status: Yup.boolean().required('Status is required'),
  type: Yup.string().required('Type is required'),
  description: Yup.string(),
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
  const formik = useFormik({
    initialValues: {
      name: '',
      value: 0,
      status: true,
      description: '',
      type: 'percentage',
    },
    validationSchema: schema,
    onSubmit: values => {
      let payload = {
        discount_name: values.name,
        value: values.value,
        is_active: values.status,
        description: values.description,
        type: values.type
      }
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
    if (query.id && token) {
      getDiscount(query.id, (response, err) => {
        if (response) {

          formik.setValues({
            name: response.discount_name,
            value: response.value,
            status: response.is_active,
            description: response.description,
            type: response.type
          });
        } else {
          console.log(err);
        }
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

  return (
    <div className="container">
      <button className='btn btn-danger my-3' onClick={() => redirectUrl()}>
        <i className="bi bi-arrow-left mx-1"></i>Back</button>
      <div className="row">
        <div className="col-md-12">
          <div className="">
            <div className="">
              <form onSubmit={formik.handleSubmit} className='d-flex flex-column gap-3 col-12 col-md-6 col-lg-3'>

                <div className="d-flex flex-column gap-2">
                  <label htmlFor="name m-2">Discount Name</label>
                  <div>
                    <input placeholder='Name' type="text " className="form-control" id="name" name="name" onChange={formik.handleChange} value={formik.values.name} />
                    {formik.errors.name && formik.touched.name && (
                      <span className=" text-danger">{formik.errors
                        .name}</span>
                    )}
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <label htmlFor="value">Discount</label>
                  <div>
                    <input placeholder='Discount'
                    onWheel={(e) => e.preventDefault()} // scroll disable
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                        e.preventDefault();
                      }
                    }} // prevent arrow key changes
                    type="number" className="form-control" id="value" name="value" onChange={formik.handleChange} value={formik.values.value} />
                    {formik.errors.value && formik.touched.value && (
                      <span className=" text-danger">{formik.errors
                        .value}</span>
                    )}
                  </div>
                </div>
                <div className="d-flex flex-column gap-2">

                  <label htmlFor="description">Description</label>
                  <div>
                    <textarea placeholder='Description' className="form-control" id="description" name="description" onChange={formik.handleChange} value={formik.values.description} />
                    {formik.errors.description && formik.touched.description && (
                      <span className=" text-danger">{formik.errors
                        .description}</span>
                    )}
                  </div>
                </div>
                <div className="d-flex flex-column gap-2">
                  <label htmlFor="type">Type</label>
                  <div className='col-6'>
                    <select className="form-select" id="type" name="type" onChange={formik.handleChange} value={formik.values.type}>

                      <option defaultChecked value="percentage" selected={formik.values.type == "percentage"}>Percentage</option>
                      <option value="amount" selected={formik.values.type == "cash"}>Amount</option>
                    </select>
                  </div>
                  {formik.errors.type && formik.touched.type && (
                    <span className=" text-danger">{formik.errors
                      .type}</span>
                  )}
                </div>



                <div className="d-flex flex-column gap-2">
                  <label htmlFor="status">Status</label>
                  <div className='col-4'>
                    <select className="form-select" id="status" name="status" onChange={formik.handleChange} value={formik.values.status}>

                      <option value={1} selected={formik.values.status}>Active</option>
                      <option value={0} selected={!formik.values.status}>Inactive</option>
                    </select>
                  </div>
                  {formik.errors.status && formik.touched.status && (
                    <span className=" text-danger">{formik.errors
                      .status}</span>
                  )}
                </div>
                <div><button disabled={formik.isSubmitting} type="submit " className="btn btn-primary">{query.id ? "Edit" : "Add"} Discount</button></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div >
  )
}

export default DiscountAdd