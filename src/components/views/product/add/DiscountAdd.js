import { useFormik } from 'formik'
import React from 'react'

const DiscountAdd=() => {
  const formik=useFormik({
    initialValues: {
      name: '',
      percentage: '',
      status: '',
    },
    onSubmit: values => {
      console.log(values);
    }
  });



  return (
    <div className="container">
      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-body">
              <form onSubmit={formik.handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Discount Name</label>
                  <input type="text" className="form-control" id="name" name="name" onChange={formik.handleChange} value={formik.values.name} />
                </div>
                <div className="form-group">
                  <label htmlFor="percentage">Discount Percentage</label>
                  <input type="text" className="form-control" id="percentage" name="percentage" onChange={formik.handleChange} value={formik.values.percentage} />
                </div>
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <input type="text" className="form-control" id="status" name="status" onChange={formik.handleChange} value={formik.values.status} />
                </div>
                <button type="submit" className="btn btn-primary">Submit</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiscountAdd