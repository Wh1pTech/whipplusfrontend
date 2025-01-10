import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction, customerAddressSummaryAction } from '@/components/actions';
import { useSelector } from 'react-redux';
import { CountryOptions } from '@/components/constants/AppConstant';
import Select from "react-select";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const schema = yup.object().shape({
    mobile_number: yup.string().required('Mobile Number is  required'),
    name: yup.string().required('Name is  required '),
    email: yup.string().email().required("Email is required"),
    house_number: yup.string().required('Unit Number is  required'),
    street_name: yup.string().required("Street name is required"),
    postcode: yup.string().required("Post Code is required"),
    city: yup.string().required('City is  required '),
    state: yup.string().required('State is  required '),
    country: yup.string().required('Country is  required '),
    parcel_type: yup.string().required('Parcel type is  required '),
    parcel_weight: yup.number().required('Weight is  required '),
});

const SendersDetail = () => {
    const router = useRouter();
    const pathName = router.asPath;
    const categorySlug = router.query.category;
    const [loading, setLoading] = useState(true);
    const [senderAddress, setSenderAddress] = useState({});
    const activeOrderData = useSelector(state => state.data.activeOrderData);

    const formik = useFormik({
        initialValues: {
            address_type: "shipping",
            mobile_number: senderAddress ? senderAddress.mobile_number : '',
            name: senderAddress ? senderAddress.name : '',
            email: senderAddress ? senderAddress.email : '',
            house_number: senderAddress ? senderAddress.house_number : '',
            street_name: senderAddress ? senderAddress.street_name : '',
            street_name_2: senderAddress ? senderAddress.street_name_2 : '',
            postcode: senderAddress ? senderAddress.postcode : '',
            city: senderAddress ? senderAddress.city : '',
            state: senderAddress ? senderAddress.state : '',
            country: senderAddress ? senderAddress.country : 'MY',
            parcel_type: senderAddress ? senderAddress.parcel_type : '',
            parcel_description: senderAddress ? senderAddress.parcel_description : '',
            parcel_weight: senderAddress ? senderAddress.parcel_weight : ''
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            createCustomerAddressAction(payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    Router.push(`/logistics/menu/${categorySlug}/receiver-detail`);
                } else {
                    console.log(err);
                    actions.setSubmitting(false);
                    if (err && err?.response?.data?.error == "invalid_weight") {
                        formik.setErrors({ parcel_weight: "Invalid weight!" })
                    }
                    if (err && err?.response?.data?.error == "invalid_zip") {
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                }
            });
            actions.setSubmitting(false);

        }
    });

    useEffect(() => {
        setLoading(true);
        customerAddressSummaryAction((response, err) => {
            if (response) {
                setSenderAddress(response.data.shipping_address);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }, []);
    return (
        <div className=''>
            <div className='d-flex flex-row'>
                <button className='btn btn-danger me-4' onClick={() => Router.push(`/logistics/menu/${categorySlug}`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>New Order</p>
            </div>
            <form onSubmit={formik.handleSubmit}>
                {loading ? <div className="text-center"><div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div></div> : <div className='row p-4 '>
                    <div className='col-sm-6'>
                        <p className='fs-20 fw-bold'>
                            Sender’s Detail
                        </p>
                        <div className="mb-3 row">
                            <label htmlFor="mobile_number" className="col-sm-3 col-form-label  fs-16">Mobile No.</label>
                            <div className="col-sm-9">
                                <input type="text" name="mobile_number" value={formik.values.mobile_number} className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`} id="mobile_number" placeholder="Insert Mobile Number" onChange={formik.handleChange} />
                                {formik.errors.mobile_number && formik.touched.mobile_number && (
                                    <p className=" text-danger">{formik.errors.mobile_number}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="name" className="col-sm-3 col-form-label  fs-16">Name</label>
                            <div className="col-sm-9">
                                <input type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
                                {formik.errors.name && formik.touched.name && (
                                    <p className=" text-danger">{formik.errors.name}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="email" className="col-sm-3 col-form-label  fs-16">Email</label>
                            <div className="col-sm-9">
                                <input type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Insert Email" onChange={formik.handleChange} />
                                {formik.errors.email && formik.touched.email && (
                                    <p className=" text-danger">{formik.errors.email}</p>
                                )}
                            </div>
                        </div>
                        <p className='fs-16 fw-bold'>Address</p>
                        <div className="mb-3 row">
                            <label htmlFor="house_number" className="col-sm-3 col-form-label  fs-16">No.</label>
                            <div className="col-sm-9">
                                <input type="text" name="house_number" value={formik.values.house_number} className={`form-control p-2 ${formik.errors.house_number && formik.touched.house_number && "error"}`} id="house_number" placeholder="Insert Unit No." onChange={formik.handleChange} />
                                {formik.errors.house_number && formik.touched.house_number && (
                                    <p className=" text-danger">{formik.errors.house_number}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="street_name" className="col-sm-3 col-form-label  fs-16">Address 1</label>
                            <div className="col-sm-9">
                                <input type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name && formik.touched.street_name && "error"}`} id="street_name" placeholder="Insert Address 1" onChange={formik.handleChange} />
                                {formik.errors.street_name && formik.touched.street_name && (
                                    <p className=" text-danger">{formik.errors.street_name}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="street_name_2" className="col-sm-3 col-form-label  fs-16">Address 2</label>
                            <div className="col-sm-9">
                                <input type="text" name="street_name_2" value={formik.values.street_name_2} className={`form-control p-2 ${formik.errors.street_name_2 && formik.touched.street_name_2 && "error"}`} id="street_name_2" placeholder="Insert Address 2" onChange={formik.handleChange} />
                                {formik.errors.street_name_2 && formik.touched.street_name_2 && (
                                    <p className=" text-danger">{formik.errors.street_name_2}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="postcode" className="col-sm-3 col-form-label  fs-16">Postcode</label>
                            <div className="col-sm-9">
                                <input type="text" name="postcode" value={formik.values.postcode} className={`form-control p-2 ${formik.errors.postcode && formik.touched.postcode && "error"}`} id="postcode" placeholder="Insert Postcode" onChange={formik.handleChange} />
                                {formik.errors.postcode && formik.touched.postcode && (
                                    <p className=" text-danger">{formik.errors.postcode}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="city" className="col-sm-3 col-form-label  fs-16">City / District</label>
                            <div className="col-sm-9">
                                <input type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="Select City / District" onChange={formik.handleChange} />
                                {formik.errors.city && formik.touched.city && (
                                    <p className=" text-danger">{formik.errors.city}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="state" className="col-sm-3 col-form-label  fs-16">State</label>
                            <div className="col-sm-9">
                                <input type="text" name="state" value={formik.values.state} className={`form-control p-2 ${formik.errors.state && formik.touched.state && "error"}`} id="state" placeholder="Select State" onChange={formik.handleChange} />
                                {formik.errors.state && formik.touched.state && (
                                    <p className=" text-danger">{formik.errors.state}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="country" className="col-sm-3 col-form-label  fs-16">Country</label>
                            <div className="col-sm-9">
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="country"
                                    className={`form-control-  p-2-  ${formik.errors.country && formik.touched.country && "error"}`}
                                    id="country"
                                    placeholder="Select Country"
                                    value={CountryOptions.filter(e => e.value == formik?.values?.country)}
                                    onChange={(e) => {
                                        formik.setFieldValue('country', e.value)
                                    }}
                                    options={CountryOptions}
                                />
                                {formik.errors.country && formik.touched.country && (
                                    <p className=" text-danger">{formik.errors.country}</p>
                                )}
                            </div>
                        </div>


                    </div>
                    <div className='col-sm-5 ms-auto'>
                        <p className='fs-20 fw-bold'>
                            Parcel Details
                        </p>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_type" className="col-sm-4 col-form-label  fs-16">Parcel Type & Size</label>
                            <div className="col-sm-7">
                                <input type="text" name="parcel_type" value={formik.values.parcel_type} className={`form-control p-2 ${formik.errors.parcel_type && formik.touched.parcel_type && "error"}`} id="parcel_type" placeholder="Insert Product type" onChange={formik.handleChange} />
                                {formik.errors.parcel_type && formik.touched.parcel_type && (
                                    <p className=" text-danger">{formik.errors.parcel_type}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_description" className="col-sm-4 col-form-label  fs-16">Parcel Description</label>
                            <div className="col-sm-7">
                                <textarea type="text" name="parcel_description" value={formik.values.parcel_description} className={`form-control p-2 ${formik.errors.parcel_description && formik.touched.parcel_description && "error"}`} id="parcel_description" placeholder="Insert short description" onChange={formik.handleChange} />
                                {formik.errors.parcel_description && formik.touched.parcel_description && (
                                    <p className=" text-danger">{formik.errors.parcel_description}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">Weight</label>
                            <div className="col-sm-7">
                                <input type="number" name="parcel_weight" value={Math.ceil(formik.values.parcel_weight)} className={`form-control p-2 ${formik.errors.parcel_weight && formik.touched.parcel_weight && "error"}`} id="parcel_weight" placeholder="Insert weight" onChange={formik.handleChange} />
                                {formik.errors.parcel_weight && formik.touched.parcel_weight && (
                                    <p className=" text-danger">{formik.errors.parcel_weight}</p>
                                )}
                            </div>
                        </div>
                        <div className='text-end me-5'>
                            <button type="submit" disabled={formik.isSubmitting} className='btn btn-primary px-4'>{formik.isSubmitting ? "Loading..." : "Next"}</button>
                        </div>
                    </div>
                </div>}
            </form>

        </div>
    )
}

export default SendersDetail;