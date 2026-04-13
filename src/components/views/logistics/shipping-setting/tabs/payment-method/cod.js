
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

function Cod() {
    const token = localStorage.getItem('auth_token');
    const [loading, setLoading] = useState(true);
    const user = useSelector(state => state.data.user);

    const formik = useFormik({
        initialValues: {
            payment_method: "cod",
            percentage: 0,
            fixed: 0,
            sgd_currency_rate: 0,
            php_currency_rate: 0,
            usd_currency_rate: 0,
            fuel_surcharge_percentage: 0,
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
        const type = {
            payment_method: "cod"
        };

        getPaymentMethods(type, (response, err) => {
            if (response) {
                formik.setValues({
                    ...formik.values,
                    percentage: response?.data?.percentage,
                    fixed: response?.data?.fixed,
                    sgd_currency_rate: response?.data?.sgd_currency_rate,
                    php_currency_rate: response?.data?.php_currency_rate,
                    usd_currency_rate: response?.data?.usd_currency_rate,
                    fuel_surcharge_percentage: response?.data?.fuel_surcharge_percentage,
                });
            }
        })

    }, [formik.values.payment_method, token]);


    return (
        <form onSubmit={formik.handleSubmit} className="col-md-7 mx-auto">

            <div>
                <div className="mb-3 row ">
                    <label htmlFor="percentage" className="col-sm-4 col-form-label  fs-16">Percentage</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="percentage" value={formik.values.percentage} className={`form-control p-2 ${formik.errors.percentage && formik.touched.percentage && "error"}`} id="percentage" placeholder="Insert percentage" onChange={formik.handleChange} />
                        {formik.errors.percentage && formik.touched.percentage && (
                            <p className=" text-danger">{formik.errors.percentage}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">Amount</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="fixed" value={Math.ceil(formik.values.fixed)} className={`form-control p-2 ${formik.errors.fixed && formik.touched.fixed && "error"}`} id="parcel_weight" placeholder="Insert amount" onChange={formik.handleChange} />
                        {formik.errors.fixed && formik.touched.fixed && (
                            <p className=" text-danger">{formik.errors.fixed}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">SGD Currency Rate</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="sgd_currency_rate" value={formik.values.sgd_currency_rate} className={`form-control p-2 ${formik.errors.sgd_currency_rate && formik.touched.sgd_currency_rate && "error"}`} id="sgd_currency_rate" placeholder="Insert amount" onChange={formik.handleChange} />
                        {formik.errors.sgd_currency_rate && formik.touched.sgd_currency_rate && (
                            <p className=" text-danger">{formik.errors.sgd_currency_rate}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">PHP Currency Rate</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="php_currency_rate" value={formik.values.php_currency_rate} className={`form-control p-2 ${formik.errors.php_currency_rate && formik.touched.php_currency_rate && "error"}`} id="php_currency_rate" placeholder="Insert amount" onChange={formik.handleChange} />
                        {formik.errors.php_currency_rate && formik.touched.php_currency_rate && (
                            <p className=" text-danger">{formik.errors.php_currency_rate}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">USD Currency Rate</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="usd_currency_rate" value={formik.values.usd_currency_rate} className={`form-control p-2 ${formik.errors.usd_currency_rate && formik.touched.usd_currency_rate && "error"}`} id="usd_currency_rate" placeholder="Insert amount" onChange={formik.handleChange} />
                        {formik.errors.usd_currency_rate && formik.touched.usd_currency_rate && (
                            <p className=" text-danger">{formik.errors.usd_currency_rate}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="fuel_surcharge_percentage" className="col-sm-4 col-form-label fs-16">Fuel Surcharge Percentage</label>
                    <div className="col-sm-8">
                        <input type="number"
                            onWheel={(e) => e.preventDefault()} // scroll disable
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                    e.preventDefault();
                                }
                            }} // prevent arrow key changes
                            name="fuel_surcharge_percentage" value={formik.values.fuel_surcharge_percentage} className={`form-control p-2 ${formik.errors.fuel_surcharge_percentage && formik.touched.fuel_surcharge_percentage && "error"}`} id="fuel_surcharge_percentage" placeholder="Insert percentage" onChange={formik.handleChange} />
                        {formik.errors.fuel_surcharge_percentage && formik.touched.fuel_surcharge_percentage && (
                            <p className=" text-danger">{formik.errors.fuel_surcharge_percentage}</p>
                        )}
                    </div>
                </div>
                {UserRolePermission(user) && <div className="w-100 text-end">
                    <button type="submit" className="btn btn-primary" disabled={formik?.isSubmitting}>{formik?.isSubmitting ? "Loading..." : "Save"}</button>
                </div>}
            </div>
        </form>

    );
}

export default Cod;