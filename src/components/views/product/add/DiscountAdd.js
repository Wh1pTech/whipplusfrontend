import { addDiscount, getDiscount, updateDiscount } from '@/components/actions';
import { useFormik } from 'formik'
import Router, { useRouter } from 'next/router';
import React, { useEffect } from 'react'
import * as Yup from 'yup'

const schema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  percentage: Yup.number().min(0).max(100).required('Percentage is required'),
  status: Yup.boolean().required('Status is required'),
  description: Yup.string(),
});



const DiscountAdd = () => {
  const router = useRouter();
  const query = router.query;
  const pathName = router.asPath;
  const formik = useFormik({
    initialValues: {
      name: '',
      percentage: '',
      status: true,
      description: '',
    },
    validationSchema: schema,
    onSubmit: values => {
      let payload = {
        discount_name: values.name,
        discount_percentage: values.percentage,
        is_active: values.status,
        description: values.description,
      }
      if (query.id) {
        updateDiscount({ id: query.id, ...payload }, (response, err) => {
          if (response) {
            Router.push('/product?tab=discount')
          } else {
            console.log(err);
          }
        });
      } else {
        addDiscount(payload, (response, err) => {
          if (response) {
            Router.push('/product?tab=discount')
          } else {
            console.log(err);
          }
        }
        )
      }

    }
  });

  useEffect(() => {
    if (query.id) {
      getDiscount(query.id, (response, err) => {
        if (response) {

          formik.setValues({
            name: response.discount_name,
            percentage: response.discount_percentage,
            status: response.is_active,
            description: response.description,
          });
        } else {
          console.log(err);
        }
      });
    }
  }, []);


  const redirectUrl = () => {
    if (pathName.match('/logistics')) {
      router.push('/logistics/product?tab=discount')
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
                  <label htmlFor="percentage">Discount Percentage</label>
                  <div>
                    <input placeholder='Percentage' type="number" className="form-control" id="percentage" name="percentage" onChange={formik.handleChange} value={formik.values.percentage} />
                    {formik.errors.percentage && formik.touched.percentage && (
                      <span className=" text-danger">{formik.errors
                        .percentage}</span>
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
                <div><button type="submit " className="btn btn-primary">{query.id ? "Edit" : "Add"} Discount</button></div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div >
  )
}

export default DiscountAdd