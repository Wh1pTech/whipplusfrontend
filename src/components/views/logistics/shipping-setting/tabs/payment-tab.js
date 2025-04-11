
import React, { useEffect, useState } from "react";
import { paymentTypeOptions } from "@/components/constants/AppConstant";
import { useFormik } from "formik";
import * as     yup from "yup";
import { payemntMethodsAction } from "@/components/actions/OrderActions";
import { getPaymentMethods } from "@/components/actions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";

const schema = yup.object().shape({
  payment_method: yup.string().required("Payment method is required"),
  percentage: yup.number().when('payment_method', {
    is: 'cod',
    then: () => yup.number().min(0, 'percentage must be greater than 0').required('Percentage is required'),
  }),
  fixed: yup.number().when('payment_method', {
    is: 'cod',
    then: () => yup.number().min(0, 'Amount must be greater than 0').required('Minimum amount is required'),
  }),
});

function PaymentTab() {
  const token = localStorage.getItem('auth_token');
  const [loading, setLoading] = useState(true);
  const user = useSelector(state => state.data.user);

  const formik = useFormik({
    initialValues: {
      payment_method: "cash",
      percentage: 0,
      fixed: 0,
      sgd_currency_rate: 0,
    },
    validationSchema: schema,
    onSubmit: (values) => {
      payemntMethodsAction(values, (response, err) => {
        if (response) {
          formik.setSubmitting(false);
        } else {
          formik.setSubmitting(false);
          console.log(err);
        }
      });
    }
  });

  useEffect(() => {
    if (formik.values.payment_method == "cod" && token) {
      const type = {
        payment_method: formik.values.payment_method
      };

      getPaymentMethods(type, (response, err) => {
        if (response) {
          formik.setValues({
            ...formik.values,
            percentage: response?.data?.percentage,
            fixed: response?.data?.fixed,
            sgd_currency_rate: response?.data?.sgd_currency_rate,
          });
        }
      })
    }
  }, [formik.values.payment_method, token]);


  return (
    <div>
      <div className="d-flex flex-row align-items-center">
        <div>
          <h3 className="fs-18">Payment Method </h3>
        </div>
      </div>
      <hr className="py-2" />
      <form onSubmit={formik.handleSubmit} className="col-md-7 mx-auto">

        <div className='d-flex flex-row flex-wrap gap-3 justify-content-between mb-4'>

          {paymentTypeOptions?.map((cat, index) => {
            return (
              <div key={index}
                onClick={() => formik.setFieldValue('payment_method', cat.value)}
                className={` bg-theme  p-3 rounded align-content-end- fs-18 product-box text-center align-content-center ${cat.value == formik.values.payment_method && 'active'}`} >
                {cat.label}
              </div>
            )
          })
          }
        </div>
        {formik.values.payment_method == "cod" && <div>
          <div className="mb-3 row ">
            <label htmlFor="percentage" className="col-sm-4 col-form-label  fs-16">Percentage</label>
            <div className="col-sm-8">
              <input type="number" name="percentage" value={formik.values.percentage} className={`form-control p-2 ${formik.errors.percentage && formik.touched.percentage && "error"}`} id="percentage" placeholder="Insert percentage" onChange={formik.handleChange} />
              {formik.errors.percentage && formik.touched.percentage && (
                <p className=" text-danger">{formik.errors.percentage}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row ">
            <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">Amount</label>
            <div className="col-sm-8">
              <input type="number" name="fixed" value={Math.ceil(formik.values.fixed)} className={`form-control p-2 ${formik.errors.fixed && formik.touched.fixed && "error"}`} id="fixed" placeholder="Insert amount" onChange={formik.handleChange} />
              {formik.errors.fixed && formik.touched.fixed && (
                <p className=" text-danger">{formik.errors.fixed}</p>
              )}
            </div>
          </div>
          <div className="mb-3 row ">
            <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">SGD Currency Rate</label>
            <div className="col-sm-8">
              <input type="number" name="sgd_currency_rate" value={Math.ceil(formik.values.sgd_currency_rate)} className={`form-control p-2 ${formik.errors.fixed && formik.touched.fixed && "error"}`} id="fixed" placeholder="Insert amount" onChange={formik.handleChange} />
              {formik.errors.sgd_currency_rate && formik.touched.sgd_currency_rate && (
                <p className=" text-danger">{formik.errors.sgd_currency_rate}</p>
              )}
            </div>
          </div>
          {UserRolePermission(user) && <div className="w-100 text-end">
            <button type="submit" className="btn btn-primary" disabled={formik?.isSubmitting}>{formik?.isSubmitting ? "Loading..." : "Save"}</button>
          </div>}
        </div>}
      </form>
    </div>
  );
}

export default PaymentTab;