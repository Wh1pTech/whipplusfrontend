import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction, customerAddressSummaryAction } from '@/components/actions';
import { useSelector } from 'react-redux';

const schema = yup.object().shape({
    price: yup.number().min(1, "Value must be greater than 1").required('Value is  required'),
    percentage: yup.number().positive("Enter valid amount").required('Percentage is  required '),
    totalAmount: yup.number().min(1, "Insured amount must be greater than 1").required('Total amount is  required '),
});

const InsuranceAmount = () => {
    const router = useRouter();
    const pathName = router.asPath;
    let slug = router.query.category;

    const formik = useFormik({
        initialValues: {
            price: '0',
            percentage: '1.5',
            totalAmount: '0',
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            // createCustomerAddressAction(payload, (response, err) => {
            //     if (response) {
            //         actions.setSubmitting(false);
            //         Router.push(`/logistics/menu/${categorySlug}/receiver-detail`);
            //     } else {
            //         console.log(err);
            //     }
            // });
            actions.setSubmitting(false);


        }
    });

    return (
        <div className=''>
            <div className='d-flex flex-row'>
                <button className='btn btn-danger me-4' onClick={() => Router.push(`/logistics/menu/${slug}`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>Insurance</p>
            </div>
            <form onSubmit={formik.handleSubmit}>
                <div className='row p-4 '>
                    <div className='col-sm-6'>
                        <p className='fs-20 fw-bold'>
                            Insert Value Amount
                        </p>
                        <div className="mb-3 row">
                            <label htmlFor="price" className="col-sm-3 col-form-label  fs-16">Value</label>
                            <div className="col-sm-9">
                                <input type="number" name="price" value={Math.ceil(formik.values.price)} className={`form-control p-2 ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="RM 0.00"
                                    onChange={(e) => {
                                        formik.setFieldValue('price', e.target.value);
                                        formik.setFieldValue('totalAmount', e.target.value * formik.values.percentage);
                                    }}
                                />
                                {formik.errors.price && formik.touched.price && (
                                    <p className=" text-danger">{formik.errors.price}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="percentage" className="col-sm-3 col-form-label  fs-16">Percentage</label>
                            <div className="col-sm-9">
                                <input type="number" name="percentage" value={formik.values.percentage} className={`form-control p-2 ${formik.errors.percentage && formik.touched.percentage && "error"}`} id="percentage" placeholder="1.5%"
                                    onChange={(e) => {
                                        formik.setFieldValue('percentage', e.target.value);
                                        formik.setFieldValue('totalAmount', e.target.value * formik.values.price);
                                    }}
                                />
                                {formik.errors.percentage && formik.touched.percentage && (
                                    <p className=" text-danger">{formik.errors.percentage}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="totalAmount" className="col-sm-3 col-form-label  fs-16">Total Insured</label>
                            <div className="col-sm-9">
                                <input type="number" readOnly name="totalAmount" value={formik.values.totalAmount} className={`form-control p-2 ${formik.errors.totalAmount && formik.touched.totalAmount && "error"}`} id="totalAmount" placeholder="1.5% X Value Amount" onChange={formik.handleChange} />
                                {formik.errors.totalAmount && formik.touched.totalAmount && (
                                    <p className=" text-danger">{formik.errors.totalAmount}</p>
                                )}
                            </div>
                        </div>
                        <div className='text-end '>
                            <button type="submit" disabled={formik.isSubmitting} className='btn btn-primary px-4'>{formik.isSubmitting ? "Loading..." : "Confirm"}</button>
                        </div>
                    </div>
                </div>
            </form>

        </div>
    )
}

export default InsuranceAmount;