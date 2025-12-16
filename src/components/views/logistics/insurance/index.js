import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { CreateProductInsuranceAction } from '@/components/actions';
import { useSelector } from 'react-redux';
import UserRolePermission from '@/components/commons/UserRolePermission';

const schema = yup.object().shape({
    country: yup.string().required('Country is required'),
    price: yup.number().min(1, "Value must be greater than 1").required('Value is  required'),
    percentage: yup.number().positive("Enter valid amount").required('Percentage is  required '),
    insurance_amount: yup.number().min(1, "Insured amount must be greater than 1").required('Total amount is  required '),
});

const InsuranceAmount = () => {
    const router = useRouter();
    const pathName = router.asPath;
    let slug = router.query.category;
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const user = useSelector(state => state.data.user);
    
    const countryOptions = [
        { value: 'malaysia', label: 'Malaysia', percentage: 1.5 },
        { value: 'singapore', label: 'Singapore', percentage: 1.2 }
    ];

    const formik = useFormik({
        initialValues: {
            country: 'malaysia',
            price: 0,
            percentage: 1.5,
            insurance_amount: 0,
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = {
                insurance_value: Number(values.price),
                insurance_amount: values.insurance_amount,
                order_id: activeOrderData.id
            }

            actions.setSubmitting(true);
            CreateProductInsuranceAction(payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    Router.push(`/logistics/menu/${slug}`);
                } else {
                    console.log(err);
                }
            });
            actions.setSubmitting(false);
        }
    });

    const handleCountryChange = (e) => {
        const selectedCountry = countryOptions.find(country => country.value === e.target.value);
        formik.setFieldValue('country', e.target.value);
        if (selectedCountry) {
            formik.setFieldValue('percentage', selectedCountry.percentage);
            // Recalculate insurance amount if price is already set
            if (formik.values.price > 0) {
                formik.setFieldValue('insurance_amount', (formik.values.price * selectedCountry.percentage) / 100);
            }
        }
    };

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
                            <label htmlFor="country" className="col-sm-3 col-form-label fs-16">Country</label>
                            <div className="col-sm-9">
                                <select 
                                    name="country" 
                                    value={formik.values.country} 
                                    className={`form-control p-2 ${formik.errors.country && formik.touched.country && "error"}`} 
                                    id="country"
                                    onChange={handleCountryChange}
                                >
                                    <option value="" disabled>Select Country</option>
                                    {countryOptions.map((country) => (
                                        <option key={country.value} value={country.value}>
                                            {country.label} ({country.percentage}%)
                                        </option>
                                    ))}
                                </select>
                                {formik.errors.country && formik.touched.country && (
                                    <p className="text-danger">{formik.errors.country}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="price" className="col-sm-3 col-form-label  fs-16">Value</label>
                            <div className="col-sm-9">
                                <input type="number" name="price" value={formik.values.price} className={`form-control p-2 ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="RM 0.00"
                                    onChange={(e) => {
                                        formik.setFieldValue('price', e.target.value);
                                        formik.setFieldValue('insurance_amount', (e.target.value * formik.values.percentage) / 100);
                                    }}
                                    onWheel={(e) => e.preventDefault()} // scroll disable
                                />
                                {formik.errors.price && formik.touched.price && (
                                    <p className=" text-danger">{formik.errors.price}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="percentage" className="col-sm-3 col-form-label  fs-16">Percentage</label>
                            <div className="col-sm-9">
                                <input type="number" name="percentage" value={formik.values.percentage} disabled={!UserRolePermission(user)} className={`form-control p-2 ${formik.errors.percentage && formik.touched.percentage && "error"}`} id="percentage" placeholder="1.5%"
                                    onChange={(e) => {
                                        formik.setFieldValue('percentage', e.target.value);
                                        formik.setFieldValue('insurance_amount', (e.target.value * formik.values.price) / 100);
                                    }}
                                    onWheel={(e) => e.preventDefault()} // scroll disable
                                />
                                {formik.errors.percentage && formik.touched.percentage && (
                                    <p className=" text-danger">{formik.errors.percentage}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="insurance_amount" className="col-sm-3 col-form-label  fs-16">Total Insured</label>
                            <div className="col-sm-9">
                                <input type="number" 
                                 onWheel={(e) => e.preventDefault()} // scroll disable
                                readOnly name="insurance_amount" value={formik.values.insurance_amount} className={`form-control p-2 ${formik.errors.insurance_amount && formik.touched.insurance_amount && "error"}`} id="insurance_amount" placeholder="1.5% X Value Amount" onChange={formik.handleChange} />
                                {formik.errors.insurance_amount && formik.touched.insurance_amount && (
                                    <p className=" text-danger">{formik.errors.insurance_amount}</p>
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