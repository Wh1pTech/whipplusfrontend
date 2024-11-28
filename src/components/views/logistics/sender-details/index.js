import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";

const schema = yup.object().shape({
    business_name: yup.string().required('Business name is a required field'),
});

const Menu = () => {
    const router = useRouter();
    const pathName = router.asPath;
    const categorySlug = router.query.category;

    const formik = useFormik({
        initialValues: {
            business_name: "",
        },
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            // AddBillingAction(payload, (response, err) => {
            //     if (response) {
            //         actions.setSubmitting(false);
            //         setIsReadonly(!isReadonly);
            //     } else {
            //         console.log(err);
            //     }
            // });
            actions.setSubmitting(true);

        }
    });

    return (
        <div className=''>
            <div className='d-flex flex-row column-gap-2'>
                <button className='btn btn-danger ' onClick={() => Router.push(`/logistics/menu/${categorySlug}`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>New Order</p>
            </div>
            <div className='row p-4'>
                <div className='col-sm-6'>
                    <p className='fs-20 fw-bold'>
                        Sender’s Detail
                    </p>
                    <form onSubmit={formik.handleSubmit}>
                        <div className="mb-3 row">
                            <label htmlFor="business_name" className="col-sm-4 col-form-label  fs-14">Business Name</label>
                            <div className="col-sm-8">
                                <input type="text" name="business_name" readOnly={isReadonly} value={formik.values.business_name} class={`form-control p-2 ${formik.errors.business_name && formik.touched.business_name && "error"}`} id="business_name" placeholder="ABC Enterprise" onChange={formik.handleChange} />
                                {formik.errors.business_name && formik.touched.business_name && (
                                    <p className=" text-danger">{formik.errors.business_name}</p>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
                <div className='col-sm-6'>
                    <p className='fs-20 fw-bold'>
                        Parcel Details
                    </p>
                </div>

            </div>

        </div>
    )
}

export default Menu