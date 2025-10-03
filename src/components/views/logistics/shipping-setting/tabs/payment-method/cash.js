
import React, { useEffect, useState } from "react";
import { paymentTypeOptions } from "@/components/constants/AppConstant";
import { useFormik } from "formik";
import * as     yup from "yup";
import { payemntMethodsAction } from "@/components/actions/OrderActions";
import { createPosBalanceAction, getPaymentMethods, ViewPosCashAmountsAction } from "@/components/actions";
import UserRolePermission from "@/components/commons/UserRolePermission";
import { useSelector } from "react-redux";

const schema = yup.object().shape({
    opening_amount: yup.number()
        .required('Opening balance is required')
        .min(0, 'Opening balance cannot be negative')
        .integer('Opening balance must be a whole number'),
    closing_amount: yup.number()
        .required('Closing balance is required')
        .min(0, 'Closing balance cannot be negative')
        .integer('Closing balance must be a whole number'),
});

function Cash() {
    const token = localStorage.getItem('auth_token');
    const [loading, setLoading] = useState(true);
    const user = useSelector(state => state.data.user);

    const formik = useFormik({
        initialValues: {
            opening_amount: 0,
            closing_amount: 0,
        },
        validationSchema: schema,
        onSubmit: (values) => {
            setLoading(true);
            console.log("values", values);
            createPosBalanceAction(values, (response, err) => {
                if (response) {
                    formik.setSubmitting(false);
                    setLoading(false);
                } else {
                    formik.setSubmitting(false);
                    console.log(err);
                    setLoading(false);
                }
            });
        },
    });

    useEffect(() => {
        const type = {
            payment_method: "cod"
        };
        setLoading(true);
        ViewPosCashAmountsAction((response, err) => {
            if (response) {
                formik.setValues({
                    ...formik.values,
                    opening_amount: response?.data?.opening_amount,
                    closing_amount: response?.data?.closing_amount,
                });
                setLoading(false);
            }
        })

    }, []);


    return (
        <form onSubmit={formik.handleSubmit} className="col-md-7 mx-auto">

            <div>
                <div className="mb-3 row ">
                    <label htmlFor="opening_amount" className="col-sm-4 col-form-label  fs-16">Opening Amount</label>
                    <div className="col-sm-8">
                        <input type="number"
                        onWheel={(e) => e.preventDefault()} // scroll disable
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                e.preventDefault();
                            }
                        }} // prevent arrow key changes
                        name="opening_amount" value={formik.values.opening_amount} className={`form-control p-2 ${formik.errors.opening_amount && formik.touched.opening_amount && "error"}`} id="opening_amount" placeholder="Insert Opening Amount" onChange={formik.handleChange} />
                        {formik.errors.opening_amount && formik.touched.opening_amount && (
                            <p className=" text-danger">{formik.errors.opening_amount}</p>
                        )}
                    </div>
                </div>
                <div className="mb-3 row ">
                    <label htmlFor="closing_amount" className="col-sm-4 col-form-label  fs-16">Closing Amount</label>
                    <div className="col-sm-8">
                        <input type="number"
                        onWheel={(e) => e.preventDefault()} // scroll disable
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                e.preventDefault();
                            }
                        }} // prevent arrow key changes
                        name="closing_amount" value={Math.ceil(formik.values.closing_amount)} className={`form-control p-2 ${formik.errors.closing_amount && formik.touched.closing_amount && "error"}`} id="closing_amount" placeholder="Insert Closing Amount" onChange={formik.handleChange} />
                        {formik.errors.closing_amount && formik.touched.closing_amount && (
                            <p className=" text-danger">{formik.errors.closing_amount}</p>
                        )}
                    </div>
                </div>
                <div className="w-100 text-end">
                    <button type="submit" className="btn btn-primary" disabled={formik?.isSubmitting}>{formik?.isSubmitting ? "Loading..." : "Save"}</button>
                </div>
            </div>
        </form>
    );
}

export default Cash;