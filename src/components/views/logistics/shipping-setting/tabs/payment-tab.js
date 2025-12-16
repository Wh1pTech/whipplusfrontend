
import React, { useEffect, useState } from "react";
import { paymentTypeOptions } from "@/components/constants/AppConstant";
import { useFormik } from "formik";
import * as     yup from "yup";
import { payemntMethodsAction } from "@/components/actions/OrderActions";
import { getPaymentMethods } from "@/components/actions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";
import Cod from "./payment-method/cod";
import Cash from "./payment-method/cash";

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
  const [paymentMethod, setPaymentMethod] = useState("cash");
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

        <div className='d-flex flex-row flex-wrap gap-3 justify-content-between mb-4'>

          {paymentTypeOptions?.map((cat, index) => {
            return (
              <div key={index}
                onClick={() =>setPaymentMethod(cat.value)}
                className={` bg-theme  p-3 rounded align-content-end- fs-18 product-box text-center align-content-center ${cat.value == paymentMethod && 'active'}`} >
                {cat.value == "cod" ? "COD" : cat.label}
              </div>
            )
          })
          }
        </div>
        {paymentMethod == "cod" && <Cod />}
        {paymentMethod == "cash" && <Cash />}

    </div>
  );
}

export default PaymentTab;