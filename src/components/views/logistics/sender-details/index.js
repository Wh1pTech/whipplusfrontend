import Router,{ useRouter } from 'next/router';
import React,{ useEffect,useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
import { createCustomerAddressAction,customerAddressSummaryAction,getCustomerAddressByPhoneAction } from '@/components/actions';
import { useSelector } from 'react-redux';
import { CountryOptions } from '@/components/constants/AppConstant';
import Select from "react-select";
import { GetState } from 'react-country-state-city';
import { FormSkeleton, SkeletonStyles } from '@/components/common/Skeleton';

const customStyles={
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const schema=yup.object().shape({
    mobile_number: yup.string()
        .required('Mobile Number is required')
        .matches(/^\+?\d{9,15}$/, 'Please enter a valid phone number'),
    name: yup.string().required('Name is  required '),
    email: yup.string().email('Invalid email').required('Email is  required '),
    street_name: yup.string().required("Address 1 is required"),
    postcode: yup.string().required("Post Code is required"),
    city: yup.string().required('City is  required '),
    state: yup.string().required('State is  required '),
    country: yup.string().required('Country is  required ')
});

const ReceicersDetail=() => {
    const router=useRouter();
    const pathName=router.asPath;
    const categorySlug=router.query.category;
    const [loading,setLoading]=useState(true);
    const [shippingAddress,setShippingAddress]=useState({});
    const [isReadOnly,setIsReadOnly]=useState(false);
    const activeOrderData=useSelector(state => state.data.activeOrderData);
    const [stateOptions,setStateOptions]=useState([]);
    const token=localStorage.getItem('auth_token');
    const formik=useFormik({
        initialValues: {
            address_type: "shipping",
            mobile_number: shippingAddress? shippingAddress.mobile_number:"",
            name: shippingAddress? shippingAddress.name:"",
            email: shippingAddress&&shippingAddress.email? shippingAddress.email:"",
            area: shippingAddress? shippingAddress.area:"",
            street_name: shippingAddress? shippingAddress.street_name:"",
            street_name_2: shippingAddress? shippingAddress.street_name_2:"",
            postcode: shippingAddress? shippingAddress.postcode:"",
            city: shippingAddress? shippingAddress.city:"",
            state: shippingAddress? shippingAddress.state:"",
            country: shippingAddress? shippingAddress.country:"MY",
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values,actions) => {
            setLoading(true);
            let payload=values;
            actions.setSubmitting(true);
            createCustomerAddressAction(payload,(response,err) => {
                if (response) {
                    actions.setSubmitting(false);
                    setLoading(false);
                    Router.push(`/logistics/menu/${categorySlug}/receiver-detail`);
                } else {
                    actions.setSubmitting(false);
                    setLoading(false);
                    if (err&&err?.response?.data?.error=="invalid_zip") {
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    if (err&&err?.response?.data?.error=="invalid_weight") {
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    if (err&&err?.response?.data?.error=="invalid_weight_and_invalid_weight") {
                        formik.setErrors({ postcode: "Delivery not available for this ZIP code." })
                    }
                    console.log(err);
                }
            });
            actions.setSubmitting(false);

        }
    });
    useEffect(() => {
        setLoading(true);
        if (token) {
            customerAddressSummaryAction((response,err) => {
                if (response) {

                    setShippingAddress(response.data.shipping_address);
                    console.log(response.data.orders_count);
                    if (( response.data.orders_count > 1 )&& response.data.shipping_address) {
                        setIsReadOnly(true);
                    }
                    setLoading(false);
                } else {
                    console.log(err);
                }
            });
        }
    },[token]);


    const triggerApiCall=(pastedValue) => {
        setLoading(true);
        let payload={
            phone_number: pastedValue.replace(/\D/g,''),
            address_type: "shipping"
        }
        getCustomerAddressByPhoneAction(payload,(response,err) => {
            if (response) {
                if (response.data) {
                    setShippingAddress(response.data);
                    formik.setFieldValue("mobile_number",pastedValue);
                    setLoading(false);
                } else {
                    formik.setFieldValue("mobile_number", pastedValue);
                    formik.setFieldValue("name", "");
                    formik.setFieldValue("email", "");
                    formik.setFieldValue("area", "");
                    formik.setFieldValue("street_name", "");
                    formik.setFieldValue("street_name_2", "");
                    formik.setFieldValue("postcode", "");
                    formik.setFieldValue("city", "");   
                    formik.setFieldValue("state", "");
                    formik.setFieldValue("country", "");
                    setLoading(false);

                }
            } else {
                console.log(err);
                setLoading(false);
            }
        });
    }

    const handlePhoneNumberPaste = (event, type) => {
        if (type == "blur") {
            let pastedValue = event.target.value.replace(/[^0-9+]/g, '');
            
            // Only add + if it was present in the original input
            if (event.target.value.includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }

            if (pastedValue.length >=11) { // Minimum 11 digits
                triggerApiCall(pastedValue);
            }
        } else {
            let pastedValue = event.clipboardData.getData("Text").replace(/[^0-9+]/g, '');
            
            // Only add + if it was present in the pasted text
            if (event.clipboardData.getData("Text").includes('+')) {
                pastedValue = pastedValue.replace(/\+/g, '');
                pastedValue = '+' + pastedValue;
            }

            if (pastedValue.length >= 11) { // Minimum 11 digits
                triggerApiCall(pastedValue);
            }
        }
    };

    useEffect(() => {
        if (formik.values&&formik.values.country) {
            let option=CountryOptions.find(item => item.value===formik.values.country);
            if (option) {
                setLoading(true);
            }
            GetState(parseInt(option.id)).then((result) => {
                let states=result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                })
                setStateOptions(states);
                setLoading(false);
            });
        }
    },[formik.values.country]);

    return (
        <div style={{ 
            height: 'calc(100vh - 100px)', 
            overflow: 'hidden', 
            position: 'relative',
            width: '100%'
        }}>
            <div className='d-flex flex-row p-4' style={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 1 }}>
                <button className='btn btn-danger me-4' disabled={loading || formik.isSubmitting} onClick={() => Router.push(`/logistics/menu/${categorySlug}`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>New Order</p>
            </div>
            <div style={{ 
                height: 'calc(100% - 60px)', 
                overflow: 'auto',
                width: '100%',
                paddingRight: '17px', // Compensate for scrollbar width
                boxSizing: 'content-box'
            }}>
                <style>{SkeletonStyles}</style>
                <form onSubmit={formik.handleSubmit}>
                    {loading ? <FormSkeleton /> : <div className='row p-4'>
                        <div className='col-sm-6'>
                            <p className='fs-20 fw-bold'>
                                Sender Details
                            </p>
                            <div className="mb-3 row">
                                <label htmlFor="mobile_number" className="col-sm-3 col-form-label  fs-16">Mobile No.</label>
                                <div className="col-sm-9">
                                    <input 
                                        readOnly={isReadOnly}   
                                        type="text" 
                                        name="mobile_number" 
                                        value={formik.values.mobile_number} 
                                        onPaste={(e) => handlePhoneNumberPaste(e, "paste")} 
                                        onBlur={(e) => handlePhoneNumberPaste(e, "blur")} 
                                        className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`} 
                                        id="mobile_number" 
                                        placeholder="Enter mobile number" 
                                        onChange={(e) => {
                                            let value = e.target.value.replace(/[^0-9+]/g, '');
                                            
                                            // Only add + if it was present in the original input
                                            if (e.target.value.includes('+')) {
                                                value = value.replace(/\+/g, '');
                                                value = '+' + value;
                                            }
                                            
                                            formik.setFieldValue('mobile_number', value);
                                        }} 
                                    />
                                    {formik.errors.mobile_number && formik.touched.mobile_number && (
                                        <p className="text-danger">{formik.errors.mobile_number}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="name" className="col-sm-3 col-form-label  fs-16">Name</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}   type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name&&formik.touched.name&&"error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
                                    {formik.errors.name&&formik.touched.name&&(
                                        <p className=" text-danger">{formik.errors.name}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="email" className="col-sm-3 col-form-label  fs-16">Email</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email&&formik.touched.email&&"error"}`} id="email" placeholder="Insert Email" onChange={formik.handleChange} />
                                    {formik.errors.email&&formik.touched.email&&(
                                        <p className=" text-danger">{formik.errors.email}</p>
                                    )}
                                </div>
                            </div>
                            <p className='fs-16 fw-bold'>Address</p>
                            <div className="mb-3 row">
                                <label htmlFor="street_name" className="col-sm-3 col-form-label  fs-16">Address 1</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name&&formik.touched.street_name&&"error"}`} id="street_name" placeholder="Insert Address 1" onChange={formik.handleChange} />
                                    {formik.errors.street_name&&formik.touched.street_name&&(
                                        <p className=" text-danger">{formik.errors.street_name}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="street_name_2" className="col-sm-3 col-form-label  fs-16">Address 2</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="text" name="street_name_2" value={formik.values.street_name_2} className={`form-control p-2 ${formik.errors.street_name_2&&formik.touched.street_name_2&&"error"}`} id="street_name_2" placeholder="Insert Address 2" onChange={formik.handleChange} />
                                    {formik.errors.street_name_2&&formik.touched.street_name_2&&(
                                        <p className=" text-danger">{formik.errors.street_name_2}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="area" className="col-sm-3 col-form-label  fs-16">Area</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="text" name="area" value={formik.values.area} className={`form-control p-2 ${formik.errors.area&&formik.touched.area&&"error"}`} id="area" placeholder="Insert Area" onChange={formik.handleChange} />
                                    {formik.errors.area&&formik.touched.area&&(
                                        <p className=" text-danger">{formik.errors.area}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="postcode" className="col-sm-3 col-form-label  fs-16">Postcode</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="text" name="postcode" value={formik.values.postcode} className={`form-control p-2 ${formik.errors.postcode&&formik.touched.postcode&&"error"}`} id="postcode" placeholder="Insert Postcode" onChange={formik.handleChange} />
                                    {formik.errors.postcode&&formik.touched.postcode&&(
                                        <p className=" text-danger">{formik.errors.postcode}</p>
                                    )}
                                </div>
                            </div>
                            <div className="mb-3 row">
                                <label htmlFor="city" className="col-sm-3 col-form-label  fs-16">City / District</label>
                                <div className="col-sm-9">
                                    <input readOnly={isReadOnly}  type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city&&formik.touched.city&&"error"}`} id="city" placeholder="Select City / District" onChange={formik.handleChange} />
                                    {formik.errors.city&&formik.touched.city&&(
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
                                       isDisabled={isReadOnly}
                                        className={`form-control-  p-2-  ${formik.errors.state&&formik.touched.state&&"error"}`}
                                        id="state"
                                        placeholder="Select State"
                                        value={stateOptions.filter(e => e.value==formik?.values?.state)}
                                        onChange={(e) => {
                                            formik.setFieldValue('state',e.value)
                                        }}
                                        options={stateOptions}
                                    />
                                    {formik.errors.state&&formik.touched.state&&(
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
                                        isDisabled={isReadOnly}
                                        name="country"
                                        className={`form-control-  p-2-  ${formik.errors.country&&formik.touched.country&&"error"}`}
                                        id="country"
                                        placeholder="Select Country"
                                        value={CountryOptions.filter(e => e.value==formik?.values?.country)}
                                        onChange={(e) => {
                                            formik.setFieldValue('country',e.value)
                                        }}
                                        options={CountryOptions}
                                    />
                                    {formik.errors.country&&formik.touched.country&&(
                                        <p className=" text-danger">{formik.errors.country}</p>
                                    )}
                                </div>
                            </div>

                            <div className='text-end'>
                                <button type="submit" disabled={loading || formik.isSubmitting} className='btn btn-primary px-4'>{loading || formik.isSubmitting? "Loading...":"Next"}</button>
                            </div>
                        </div>
                    </div>}
                </form>
            </div>
        </div>
    )
}

export default ReceicersDetail;
