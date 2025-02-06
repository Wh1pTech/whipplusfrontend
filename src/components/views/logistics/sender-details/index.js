import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction, customerAddressSummaryAction, getCustomerAddressByPhoneAction, getPaymentMethods } from '@/components/actions';
import { useSelector } from 'react-redux';
import { CountryOptions, StateOptions } from '@/components/constants/AppConstant';
import Select from "react-select";
import { payemntMethodsSelectAction } from '@/components/actions/OrderActions';
import moment from 'moment';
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
    parcel_size: yup.string().required('Size is  required'),
    street_name: yup.string().required("Address 1 is required"),
    postcode: yup.string().required("Post Code is required"),
    city: yup.string().required('City is  required '),
    state: yup.string().required('State is  required '),
    country: yup.string().required('Country is  required '),
    parcel_type: yup.string().required('Parcel type is  required '),
    parcel_weight: yup.number().required('Weight is  required '),
    cod_price: yup.string().when('delivery_type', {
        is: true,
        then: () => yup.string().required('Price is required')
    }),
    minimum_payable_amount: yup.string().when('delivery_type', {
        is: true,
        then: () => yup.string().required('Minimum Payable Amount is required')
    }),

});

const SendersDetail = () => {
    const router = useRouter();
    const pathName = router.asPath;
    const categorySlug = router.query.category;
    const [loading, setLoading] = useState(true);
    const [senderAddress, setSenderAddress] = useState({});
    const [orderData, setOrderData] = useState({});
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const [codRate, setCodRate] = useState({});
    const today = moment().format('DD-MM-YYYY');
    var nextThreeDays = moment(today, "DD-MM-YYYY").add(3, 'days').format('YYYY-MM-DD');
    const token = localStorage.getItem('auth_token');
    const formik = useFormik({
        initialValues: {
            address_type: "shipping",
            mobile_number: senderAddress && senderAddress.mobile_number ? senderAddress.mobile_number : '',
            name: senderAddress && senderAddress.name ? senderAddress.name : '',
            email: senderAddress && senderAddress.email ? senderAddress.email : '',
            delivery_date: senderAddress && senderAddress.delivery_date ? senderAddress.delivery_date : nextThreeDays,
            area: senderAddress && senderAddress.area ? senderAddress.area : '',
            street_name: senderAddress && senderAddress.street_name ? senderAddress.street_name : '',
            street_name_2: senderAddress && senderAddress.street_name_2 ? senderAddress.street_name_2 : '',
            postcode: senderAddress && senderAddress.postcode ? senderAddress.postcode : '',
            city: senderAddress && senderAddress.city ? senderAddress.city : '',
            state: senderAddress && senderAddress.state ? senderAddress.state : '',
            country: senderAddress && senderAddress.country ? senderAddress.country : 'MY',
            parcel_type: senderAddress && senderAddress.parcel_type ? senderAddress.parcel_type : '',
            parcel_size: senderAddress && senderAddress.parcel_size ? senderAddress.parcel_size : '',
            order_number: orderData && orderData.order_number ? orderData.order_number : '',
            parcel_description: senderAddress && senderAddress.parcel_description ? senderAddress.parcel_description : '',
            parcel_weight: senderAddress && senderAddress.parcel_weight ? senderAddress.parcel_weight : '',
            delivery_type: senderAddress && senderAddress.delivery_type ? true : false,
            instructions: senderAddress && senderAddress.instructions ? senderAddress.instructions : '',
            weekend_delivery: senderAddress && senderAddress.weekend_delivery ? true : false,
            is_dangerous: senderAddress && senderAddress.is_dangerous ? true : false,
            cod_price: senderAddress && senderAddress.cod_price ? senderAddress.cod_price : 0,
            minimum_payable_amount: senderAddress && senderAddress.minimum_payable_amount ? senderAddress.minimum_payable_amount : 0,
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

    const triggerApiCall = (pastedValue) => {
        let payload = {
            phone_number: pastedValue.replace(/\D/g, ''),
            address_type: "shipping"
        }
        getCustomerAddressByPhoneAction(payload, (response, err) => {
            if (response) {
                setSenderAddress(response.data);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }

    useEffect(() => {
        setLoading(true);
        if (token) {
            customerAddressSummaryAction((response, err) => {
                if (response) {
                    setSenderAddress(response.data.shipping_address);
                    setOrderData(response.data.order);
                    setLoading(false);
                } else {
                    console.log(err);
                }
            });
        }
    }, [token]);

    useEffect(() => {
        if (formik.values && formik.values.delivery_type && token) {
            let paylaod = {
                payment_method: formik.values.delivery_type ? 'cod' : 'cash'
            }
            payemntMethodsSelectAction(paylaod, (response, err) => {
                if (response) {
                    if (!formik.values.delivery_type) {
                        formik.setFieldValue('cod_price', 0);
                        formik.setFieldValue('minimum_payable_amount', 0);
                    }
                }
            });

            getPaymentMethods(paylaod, (response, err) => {
                if (response) {
                    setCodRate(response.data);
                }
            });
        } else {
            let paylaod = {
                payment_method: formik.values.delivery_type ? 'cod' : 'cash'
            }
            payemntMethodsSelectAction(paylaod, (response, err) => {
                if (response) {
                    if (!formik.values.delivery_type) {
                        formik.setFieldValue('cod_price', 0);
                        formik.setFieldValue('minimum_payable_amount', 0);
                    }
                }
            });
        }
    }, [formik.values.delivery_type]);

    const handlePhoneNumberPaste = (event) => {
        const pastedValue = event.clipboardData.getData("Text");
        if (pastedValue.length >= 9) {
            triggerApiCall(pastedValue);
        }
    };


    useEffect(() => {
        if (formik?.values?.cod_price && token && codRate) {
            let amount = (formik?.values?.cod_price * codRate?.percentage) / 100;
            let fixedAmount = codRate.fixed;
            if (amount <= fixedAmount) {
                formik.setFieldValue('minimum_payable_amount', fixedAmount)
            } else {
                formik.setFieldValue('minimum_payable_amount', amount)
            }

        }
    }, [formik?.values?.cod_price, codRate, token]);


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
                            Sender's Detail
                        </p>
                        <div className="mb-3 row">
                            <label htmlFor="mobile_number" className="col-sm-3 col-form-label  fs-16">Mobile No.</label>
                            <div className="col-sm-9">
                                <input type="text" name="mobile_number" value={formik.values.mobile_number} className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`} id="mobile_number" onPaste={handlePhoneNumberPaste} placeholder="Insert Mobile Number" onChange={formik.handleChange} />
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
                            <label htmlFor="area" className="col-sm-3 col-form-label  fs-16">Area</label>
                            <div className="col-sm-9">
                                <input type="text" name="area" value={formik.values.area} className={`form-control p-2 ${formik.errors.area && formik.touched.area && "error"}`} id="area" placeholder="Insert Area" onChange={formik.handleChange} />
                                {formik.errors.area && formik.touched.area && (
                                    <p className=" text-danger">{formik.errors.area}</p>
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
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="state"
                                    className={`form-control-  p-2-  ${formik.errors.state && formik.touched.state && "error"}`}
                                    id="state"
                                    placeholder="Select State"
                                    value={StateOptions.filter(e => e.value == formik?.values?.state)}
                                    onChange={(e) => {
                                        formik.setFieldValue('state', e.value)
                                    }}
                                    options={StateOptions}
                                />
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
                        {/* <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="delivery_date" className="col-sm-4 col-form-label fs-16">Delivery Date</label>
                            <div className="col-sm-7">
                                <input
                                    type="date"
                                    name="delivery_date"
                                    value={formik.values.delivery_date}
                                    className={`form-control p-2 ${formik.errors.delivery_date && formik.touched.delivery_date && "error"}`}
                                    id="delivery_date"
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.delivery_date && formik.touched.delivery_date && (
                                    <p className="text-danger">{formik.errors.delivery_date}</p>
                                )}
                            </div>
                        </div> */}
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_type" className="col-sm-4 col-form-label  fs-16">Parcel Type</label>
                            <div className="col-sm-7">
                                <input type="text" name="parcel_type" value={formik.values.parcel_type} className={`form-control p-2 ${formik.errors.parcel_type && formik.touched.parcel_type && "error"}`} id="parcel_type" placeholder="Insert Product type" onChange={formik.handleChange} />
                                {formik.errors.parcel_type && formik.touched.parcel_type && (
                                    <p className=" text-danger">{formik.errors.parcel_type}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_type" className="col-sm-4 col-form-label  fs-16">Size</label>
                            <div className="col-sm-7">
                                <input type="text" name="parcel_size" value={formik.values.parcel_size} className={`form-control p-2 ${formik.errors.parcel_size && formik.touched.parcel_size && "error"}`} id="parcel_size" placeholder="Insert Product Size" onChange={formik.handleChange} />
                                {formik.errors.parcel_size && formik.touched.parcel_size && (
                                    <p className=" text-danger">{formik.errors.parcel_size}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_weight" className="col-sm-4 col-form-label fs-16">Weight (kg)</label>
                            <div className="col-sm-7">
                                <input
                                    type="number"
                                    name="parcel_weight"
                                    value={formik.values.parcel_weight}
                                    className={`form-control p-2 ${formik.errors.parcel_weight && formik.touched.parcel_weight && "error"}`}
                                    id="parcel_weight"
                                    placeholder="Insert weight"
                                    min="0"
                                    step="0.01"
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.parcel_weight && formik.touched.parcel_weight && (
                                    <p className="text-danger">{formik.errors.parcel_weight}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label className="col-sm-4 col-form-label fs-16">Cod</label>
                            <div className="col-sm-7">
                                <div className="form-check form-switch d-flex align-items-center gap-2">
                                    <input
                                        type="checkbox"
                                        name="delivery_type"
                                        className="form-check-input me-2"
                                        role="switch"
                                        checked={formik.values.delivery_type}
                                        onChange={formik.handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                        {formik.values.delivery_type && (
                            <>
                                <div className="mb-3 row gap-0 column-gap-2">
                                    <label className="col-sm-4 col-form-label fs-16">Price (RM)</label>
                                    <div className="col-sm-7">
                                        <input
                                            type="number"
                                            name="cod_price"
                                            className={`form-control p-2 ${formik.errors.cod_price && formik.touched.cod_price && "error"}`}
                                            value={formik.values.cod_price}
                                            onChange={formik.handleChange}
                                            placeholder="Enter price"
                                        />
                                        {formik.errors.cod_price && formik.touched.cod_price && (
                                            <p className="text-danger">{formik.errors.cod_price}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="mb-3 row gap-0 column-gap-2">
                                    <label className="col-sm-4 col-form-label fs-16">Payable Amount (RM)</label>
                                    <div className="col-sm-7">
                                        <input
                                            type="text"
                                            className="form-control p-2"
                                            name='minimum_payable_amount'
                                            value={formik?.values?.minimum_payable_amount || 0}
                                            readOnly
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="order_number" className="col-sm-4 col-form-label  fs-16">Order Number</label>
                            <div className="col-sm-7">
                                <input type="text" name="parcel_size" value={formik.values.order_number} className={`form-control p-2 ${formik.errors.order_number && formik.touched.order_number && "error"}`} id="order_number" placeholder="Insert Order number" onChange={formik.handleChange} />
                                {formik.errors.order_number && formik.touched.order_number && (
                                    <p className=" text-danger">{formik.errors.order_number}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="instructions" className="col-sm-4 col-form-label fs-16">Instructions</label>
                            <div className="col-sm-7">
                                <textarea
                                    name="instructions"
                                    value={formik.values.instructions}
                                    className={`form-control p-2 ${formik.errors.instructions && formik.touched.instructions && "error"}`}
                                    id="instructions"
                                    placeholder="Add delivery instructions"
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.instructions && formik.touched.instructions && (
                                    <p className="text-danger">{formik.errors.instructions}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label className="col-sm-4 col-form-label fs-16">Weekend Delivery</label>
                            <div className="col-sm-7">
                                <div className="form-check form-switch">
                                    <input
                                        type="checkbox"
                                        name="weekend_delivery"
                                        className="form-check-input"
                                        role="switch"
                                        checked={formik.values.weekend_delivery}
                                        onChange={formik.handleChange}
                                    />
                                </div>
                                {formik.errors.weekend_delivery && formik.touched.weekend_delivery && (
                                    <p className="text-danger">{formik.errors.weekend_delivery}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label htmlFor="parcel_description" className="col-sm-4 col-form-label fs-16">Parcel Description</label>
                            <div className="col-sm-7">
                                <textarea
                                    type="text"
                                    name="parcel_description"
                                    value={formik.values.parcel_description}
                                    className={`form-control p-2 ${formik.errors.parcel_description && formik.touched.parcel_description && "error"}`}
                                    id="parcel_description"
                                    placeholder="Insert short description"
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.parcel_description && formik.touched.parcel_description && (
                                    <p className="text-danger">{formik.errors.parcel_description}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row gap-0 column-gap-2">
                            <label className="col-sm-4 col-form-label fs-16">Dangerous Goods</label>
                            <div className="col-sm-7">
                                <div className="form-check form-switch">
                                    <input
                                        type="checkbox"
                                        name="is_dangerous"
                                        className="form-check-input"
                                        role="switch"
                                        checked={formik.values.is_dangerous}
                                        onChange={formik.handleChange}
                                    />
                                </div>
                                {formik.errors.is_dangerous && formik.touched.is_dangerous && (
                                    <p className="text-danger">{formik.errors.is_dangerous}</p>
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