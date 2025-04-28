import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import { useFormik } from "formik";
import * as yup from "yup";
// import PaymentModal from '@/components/modals/PaymentModal';
// import PaymentReferenceModal from '@/components/modals/PaymentReferenceModal';
// import CashReceiptModal from '@/components/modals/CashReceiptModal';
// import EmailReceiptModal from '@/components/modals/EmailReceiptModal';
import { customerAddressSummaryAction } from '@/components/actions';
import { useDispatch, useSelector } from 'react-redux';
import { setActiveOrderData, setOrders } from '@/redux/auth/user.slice';
import { CountryOptions } from '@/components/constants/AppConstant';
import { GetState } from 'react-country-state-city';

const schema = yup.object().shape({
    // mobile_number: yup.string().required('Mobile Number is  required'),
    // sender_name: yup.string().required('Name is  required '),
    // sender_email: yup.string().email().required("Email is required"),
    // sender_house_number: yup.string().required('Unit Number is  required'),
    // sender_street_name: yup.string().required("Street name is required"),
    // sender_postcode: yup.string().required("Post Code is required"),
    // sender_city: yup.string().required('City is  required '),
    // sender_state: yup.string().required('State is  required '),
    // sender_country: yup.string().required('Country is  required '),
    // parcel_type: yup.string().required('Parcel type is  required '),
    // parcel_weight: yup.string().required('Weight is  required '),
    // mobile_number: yup.string().required('Mobile Number is  required'),
    // name: yup.string().required('Name is  required '),
    // email: yup.string().email().required("Email is required"),
    // house_number: yup.string().required('Unit Number is  required'),
    // street_name: yup.string().required("Street name is required"),
    // postcode: yup.string().required("Post Code is required"),
    // city: yup.string().required('City is  required '),
    // state: yup.string().required('State is  required '),
    // country: yup.string().required('Country is  required ')
});

const OrderSummary = () => {
    const router = useRouter();
    const pathName = router.asPath;
    const categorySlug = router.query.category;
    const [stateOptions, setStateOptions] = useState([]);
    const [stateOptions2, setStateOptions2] = useState([]);

    const [senderAddress, setSenderAddress] = useState({});
    const [receiverAddress, setReceiverAddress] = useState({});
    const [loading, setLoading] = useState(true);
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    const user = useSelector(state => state.data.user);
    const [paymentType, setPaymentType] = useState(activeOrderData ? activeOrderData.payment_method : 'cod');
    const token = localStorage.getItem('auth_token');
    const dispatch = useDispatch();
    const formik = useFormik({
        initialValues: {
            mobile_number: senderAddress ? senderAddress.mobile_number : '',
            sender_name: senderAddress ? senderAddress.name : '',
            sender_email: senderAddress ? senderAddress.email : "",
            sender_street_name: senderAddress ? senderAddress.street_name : "",
            sender_street_name_2: senderAddress ? senderAddress.street_name_2 : "",
            sender_postcode: senderAddress ? senderAddress.postcode : "",
            sender_city: senderAddress ? senderAddress.city : "",
            sender_state: senderAddress ? stateOptions?.find(item => item.value === senderAddress?.state)?.label : "",
            sender_country: senderAddress ? CountryOptions?.find(item => item.value === senderAddress?.country)?.label : "",
            parcel_type: receiverAddress ? receiverAddress.parcel_type : "",
            parcel_description: receiverAddress ? receiverAddress.parcel_description : "",
            parcel_weight: receiverAddress ? receiverAddress.parcel_weight : "",
            name: receiverAddress ? receiverAddress.name : "",
            email: receiverAddress ? receiverAddress.email : "",
            receiver_mobile_number: receiverAddress ? receiverAddress.mobile_number : "",
            street_name: receiverAddress ? receiverAddress.street_name : "",
            street_name_2: receiverAddress ? receiverAddress.street_name_2 : "",
            postcode: receiverAddress ? receiverAddress.postcode : "",
            city: receiverAddress ? receiverAddress.city : "",
            state: receiverAddress ? stateOptions2?.find(item => item.value === receiverAddress?.state)?.label : "",
            country: receiverAddress ? CountryOptions?.find(item => item.value === receiverAddress?.country)?.label : "",
            parcel_name: activeOrderData ? activeOrderData.sub_total : "",
            tax: activeOrderData && (parseFloat(activeOrderData?.payment_method_amount) > 0) ? activeOrderData?.cod_tax : activeOrderData?.tax_amount || 0,
            parcel_weight_price: activeOrderData ? activeOrderData.shipping_price : '',
            price: activeOrderData && (parseFloat(activeOrderData?.payment_method_amount) > 0) ? activeOrderData?.cod_total_amount : activeOrderData?.total_amount_with_tax || 0,
            minimum_payable_amount: receiverAddress ? receiverAddress?.minimum_payable_amount : 0,
            bank_name: receiverAddress ? receiverAddress?.bank_name : "",
            bank_account_name: receiverAddress ? receiverAddress?.bank_account_name : "",
            bank_account_number: receiverAddress ? receiverAddress?.bank_account_number : "",
            identification_number: receiverAddress ? receiverAddress?.identification_number : "",
            item_description: receiverAddress ? receiverAddress?.item_description : "",
            item_price: receiverAddress ? receiverAddress?.item_price : "",
            item_quantity: receiverAddress ? receiverAddress?.item_quantity : "",
            item_image_url: receiverAddress ? receiverAddress?.item_image_url : "",
            authorzie_letter_url: receiverAddress ? receiverAddress?.authorzie_letter_url : "",
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            Router.push(`/logistics/menu/${categorySlug}/receiver-detail`)
            // change this route 

            // Chnage this router(payload, (response, err) => {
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

    const [showItemsTable, setShowItemsTable] = useState(false);
    const [shippingItems, setShippingItems] = useState([]);

    useEffect(() => {
        if (formik.values && formik.values.country) {
            let option = CountryOptions.find(item => item.label === formik.values.country);
            if (option) {
                GetState(parseInt(option.id)).then((result) => {
                    let states = result.map((item) => {
                        return {
                            value: item.name,
                            label: item.name
                        }
                    })
                    setStateOptions2(states);
                });
            }

        }
    }, [formik.values.country]);
    useEffect(() => {
        if (formik.values && formik.values.sender_country) {
            let option = CountryOptions.find(item => item.label === formik.values.sender_country);
            if (option) {
                GetState(parseInt(option.id)).then((result) => {
                    let states = result.map((item) => {
                        return {
                            value: item.name,
                            label: item.name
                        }
                    })
                    setStateOptions(states);
                });
            }

        }
    }, [formik.values.sender_country]);

    useEffect(() => {
        setLoading(true);
        customerAddressSummaryAction((response, err) => {
            if (response) {
                setSenderAddress(response.data.shipping_address);
                setReceiverAddress(response.data.receiving_address);
                dispatch(setActiveOrderData(response.data.order));
                dispatch(setOrders(response.data.orders));
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }, [token]);

    useEffect(() => {
        if (receiverAddress?.items) {
            try {
                const parsedItems = JSON.parse(receiverAddress.items);
                setShippingItems(parsedItems);
            } catch (err) {
                console.error("Error parsing shipping items:", err);
                setShippingItems([]);
            }
        }
    }, [senderAddress]);

    const getProductsWeight = () => {
        let weight = receiverAddress?.parcel_weight;
        if (weight <= 1) {
            return weight
        } else {
            return Math.ceil(receiverAddress?.parcel_weight);
        }
    };

    return (
        <div className=''>
            <div className='d-flex flex-row'>
                <button className='btn btn-danger me-4' onClick={() => Router.push(`/logistics/menu/${categorySlug}/receiver-detail`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>New Order</p>
            </div>
            {loading ? <div className="text-center"><div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div></div> : <div className='row p-4 '>
                <div className='col-sm-6'>
                    <p className='fs-20 fw-bold'>
                        Summary
                    </p>
                    <div className="mb-3 row">
                        <label htmlFor="mobile_number" className="col-sm-4 col-form-label  fs-16">Mobile No.</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="mobile_number" value={formik.values.mobile_number} className={`form-control p-2 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`} id="mobile_number" placeholder="Insert Mobile Number" onChange={formik.handleChange} />
                            {formik.errors.mobile_number && formik.touched.mobile_number && (
                                <p className=" text-danger">{formik.errors.mobile_number}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_name" className="col-sm-4 col-form-label  fs-16">Name</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_name" value={formik.values.sender_name} className={`form-control p-2 ${formik.errors.sender_name && formik.touched.sender_name && "error"}`} id="sender_name" placeholder="Insert Name" onChange={formik.handleChange} />
                            {formik.errors.sender_name && formik.touched.sender_name && (
                                <p className=" text-danger">{formik.errors.sender_name}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_email" className="col-sm-4 col-form-label  fs-16">Email</label>
                        <div className="col-sm-8">
                            <input readOnly type="email" name="sender_email" value={formik.values.sender_email} className={`form-control p-2 ${formik.errors.sender_email && formik.touched.sender_email && "error"}`} id="sender_email" placeholder="Insert Email" onChange={formik.handleChange} />
                            {formik.errors.sender_email && formik.touched.sender_email && (
                                <p className=" text-danger">{formik.errors.sender_email}</p>
                            )}
                        </div>
                    </div>
                    <p className='fs-16 fw-bold'>Address</p>
                    {/* <div className="mb-3 row">
                        <label htmlFor="sender_house_number" className="col-sm-4 col-form-label  fs-16">No.</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_house_number" value={formik.values.sender_house_number} className={`form-control p-2 ${formik.errors.sender_house_number && formik.touched.sender_house_number && "error"}`} id="sender_house_number" placeholder="Insert Unit No." onChange={formik.handleChange} />
                            {formik.errors.sender_house_number && formik.touched.sender_house_number && (
                                <p className=" text-danger">{formik.errors.sender_house_number}</p>
                            )}
                        </div>
                    </div> */}
                    <div className="mb-3 row">
                        <label htmlFor="sender_street_name" className="col-sm-4 col-form-label  fs-16">Street Name</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_street_name" value={formik.values.sender_street_name} className={`form-control p-2 ${formik.errors.sender_street_name && formik.touched.sender_street_name && "error"}`} id="sender_street_name" placeholder="Insert Street Name" onChange={formik.handleChange} />
                            {formik.errors.sender_street_name && formik.touched.sender_street_name && (
                                <p className=" text-danger">{formik.errors.sender_street_name}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_street_name_2" className="col-sm-4 col-form-label  fs-16">Street Name</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_street_name_2" value={formik.values.sender_street_name_2} className={`form-control p-2 ${formik.errors.sender_street_name_2 && formik.touched.sender_street_name_2 && "error"}`} id="sender_street_name_2" placeholder="Insert Street Name 2" onChange={formik.handleChange} />
                            {formik.errors.sender_street_name_2 && formik.touched.sender_street_name_2 && (
                                <p className=" text-danger">{formik.errors.sender_street_name_2}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_postcode" className="col-sm-4 col-form-label  fs-16">Postcode</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_postcode" value={formik.values.sender_postcode} className={`form-control p-2 ${formik.errors.sender_postcode && formik.touched.sender_postcode && "error"}`} id="sender_postcode" placeholder="Insert Postcode" onChange={formik.handleChange} />
                            {formik.errors.sender_postcode && formik.touched.sender_postcode && (
                                <p className=" text-danger">{formik.errors.sender_postcode}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_city" className="col-sm-4 col-form-label  fs-16">City / District</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_city" value={formik.values.sender_city} className={`form-control p-2 ${formik.errors.sender_city && formik.touched.sender_city && "error"}`} id="sender_city" placeholder="Select City / District" onChange={formik.handleChange} />
                            {formik.errors.sender_city && formik.touched.sender_city && (
                                <p className=" text-danger">{formik.errors.sender_city}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_state" className="col-sm-4 col-form-label  fs-16">State</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_state" value={formik.values.sender_state} className={`form-control p-2 ${formik.errors.sender_state && formik.touched.sender_state && "error"}`} id="sender_state" placeholder="Select State" onChange={formik.handleChange} />
                            {formik.errors.sender_state && formik.touched.sender_state && (
                                <p className=" text-danger">{formik.errors.sender_state}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="sender_country" className="col-sm-4 col-form-label  fs-16">Country</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="sender_country" value={formik.values.sender_country} className={`form-control p-2 ${formik.errors.sender_country && formik.touched.sender_country && "error"}`} id="sender_country" placeholder="Insert Country" onChange={formik.handleChange} />
                            {formik.errors.sender_country && formik.touched.sender_country && (
                                <p className=" text-danger">{formik.errors.sender_country}</p>
                            )}
                        </div>
                    </div>
                    <p className='fs-20 fw-bold'>
                        Parcel Details
                    </p>
                    {/* <div className="mb-3 row ">
                        <label htmlFor="parcel_type" className="col-sm-4 col-form-label  fs-16">Parcel Type & Size</label>
                        <div className="col-sm-8">
                            <input readOnly type="text" name="parcel_type" value={formik.values.parcel_type} className={`form-control p-2 ${formik.errors.parcel_type && formik.touched.parcel_type && "error"}`} id="parcel_type" placeholder="Insert Product type" onChange={formik.handleChange} />
                            {formik.errors.parcel_type && formik.touched.parcel_type && (
                                <p className=" text-danger">{formik.errors.parcel_type}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="parcel_description" className="col-sm-4 col-form-label  fs-16">Parcel Description</label>
                        <div className="col-sm-8">
                            <textarea readOnly type="text" name="parcel_description" value={formik.values.parcel_description} className={`form-control p-2 ${formik.errors.parcel_description && formik.touched.parcel_description && "error"}`} id="parcel_description" placeholder="Insert short description" onChange={formik.handleChange} />
                            {formik.errors.parcel_description && formik.touched.parcel_description && (
                                <p className=" text-danger">{formik.errors.parcel_description}</p>
                            )}
                        </div>
                    </div> */}
                    <div className="mb-3 row">
                        <label htmlFor="parcel_weight" className="col-sm-4 col-form-label  fs-16">Weight</label>
                        <div className="col-sm-8">
                            <input readOnly type="number" name="parcel_weight" value={Math.ceil(formik.values.parcel_weight)} className={`form-control p-2 ${formik.errors.parcel_weight && formik.touched.parcel_weight && "error"}`} id="parcel_weight" placeholder="Insert weight" onChange={formik.handleChange} />
                            {formik.errors.parcel_weight && formik.touched.parcel_weight && (
                                <p className=" text-danger">{formik.errors.parcel_weight}</p>
                            )}
                        </div>
                    </div>

                </div >
                <div className='col-sm-5 ms-auto'>
                    <p className='fs-20 fw-bold'>
                        Receiver Details
                    </p>
                    <div className="mb-3 row">
                        <label htmlFor="mobile_number" className="col-sm-3 col-form-label  fs-16">Mobile No.</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="mobile_number" value={formik.values.receiver_mobile_number} className={`form-control p-2 ${formik.errors.receiver_mobile_number && formik.touched.receiver_mobile_number && "error"}`} id="mobile_number" placeholder="Insert Mobile Number" onChange={formik.handleChange} />
                            {formik.errors.receiver_mobile_number && formik.touched.receiver_mobile_number && (
                                <p className=" text-danger">{formik.errors.receiver_mobile_number}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="name" className="col-sm-3 col-form-label  fs-16">Name</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Insert Name" onChange={formik.handleChange} />
                            {formik.errors.name && formik.touched.name && (
                                <p className=" text-danger">{formik.errors.name}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="email" className="col-sm-3 col-form-label  fs-16">Email</label>
                        <div className="col-sm-9">
                            <input readOnly type="email" name="email" value={formik.values.email} className={`form-control p-2 ${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Insert Email" onChange={formik.handleChange} />
                            {formik.errors.email && formik.touched.email && (
                                <p className=" text-danger">{formik.errors.email}</p>
                            )}
                        </div>
                    </div>
                    <p className='fs-16 fw-bold'>Address</p>
                    {/* <div className="mb-3 row">
                        <label htmlFor="house_number" className="col-sm-3 col-form-label  fs-16">No.</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="house_number" value={formik.values.house_number} className={`form-control p-2 ${formik.errors.house_number && formik.touched.house_number && "error"}`} id="house_number" placeholder="Insert Unit No." onChange={formik.handleChange} />
                            {formik.errors.house_number && formik.touched.house_number && (
                                <p className=" text-danger">{formik.errors.house_number}</p>
                            )}
                        </div>
                    </div> */}
                    <div className="mb-3 row">
                        <label htmlFor="street_name" className="col-sm-3 col-form-label  fs-16">Street Name</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="street_name" value={formik.values.street_name} className={`form-control p-2 ${formik.errors.street_name && formik.touched.street_name && "error"}`} id="street_name" placeholder="Insert Street Name" onChange={formik.handleChange} />
                            {formik.errors.street_name && formik.touched.street_name && (
                                <p className=" text-danger">{formik.errors.street_name}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="street_name_2" className="col-sm-3 col-form-label  fs-16">Street Name</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="street_name_2" value={formik.values.street_name_2} className={`form-control p-2 ${formik.errors.street_name_2 && formik.touched.street_name_2 && "error"}`} id="street_name_2" placeholder="Insert Street Name 2" onChange={formik.handleChange} />
                            {formik.errors.street_name_2 && formik.touched.street_name_2 && (
                                <p className=" text-danger">{formik.errors.street_name_2}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="postcode" className="col-sm-3 col-form-label  fs-16">Postcode</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="postcode" value={formik.values.postcode} className={`form-control p-2 ${formik.errors.postcode && formik.touched.postcode && "error"}`} id="postcode" placeholder="Insert Postcode" onChange={formik.handleChange} />
                            {formik.errors.postcode && formik.touched.postcode && (
                                <p className=" text-danger">{formik.errors.postcode}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="city" className="col-sm-3 col-form-label  fs-16">City / District</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="city" value={formik.values.city} className={`form-control p-2 ${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="Select City / District" onChange={formik.handleChange} />
                            {formik.errors.city && formik.touched.city && (
                                <p className=" text-danger">{formik.errors.city}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="state" className="col-sm-3 col-form-label  fs-16">State</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="state" value={formik.values.state} className={`form-control p-2 ${formik.errors.state && formik.touched.state && "error"}`} id="state" placeholder="Select State" onChange={formik.handleChange} />
                            {formik.errors.state && formik.touched.state && (
                                <p className=" text-danger">{formik.errors.state}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-3 row">
                        <label htmlFor="country" className="col-sm-3 col-form-label  fs-16">Country</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="country" value={formik.values.country} className={`form-control p-2 ${formik.errors.country && formik.touched.country && "error"}`} id="country" placeholder="Insert Country" onChange={formik.handleChange} />
                            {formik.errors.country && formik.touched.country && (
                                <p className=" text-danger">{formik.errors.country}</p>
                            )}
                        </div>
                    </div>
                    <p className='fs-20 fw-bold'>
                        Order Summary
                    </p>

                    {(parseFloat(activeOrderData?.payment_method_amount) > 0) && <>
                        <p className='fs-16 fw-bold'>COD Details:</p>
                        <div className="mb-3 row">
                            <label htmlFor="minimum_payable_amount" className="col-sm-3 col-form-label  fs-16">Bank Name</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="bank_name" value={formik.values.bank_name} className={`form-control p-2 ${formik.errors.bank_name && formik.touched.bank_name && "error"}`} id="bank_name" placeholder="Insert Bank Name" onChange={formik.handleChange} />
                                {formik.errors.bank_name && formik.touched.bank_name && (
                                    <p className=" text-danger">{formik.errors.bank_name}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="bank_account_name" className="col-sm-3 col-form-label  fs-16">Bank Account Name</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="bank_account_name" value={formik.values.bank_account_name} className={`form-control p-2 ${formik.errors.bank_account_name && formik.touched.bank_account_name && "error"}`} id="bank_account_name" placeholder="Insert Bank Account Name" onChange={formik.handleChange} />
                                {formik.errors.bank_account_name && formik.touched.bank_account_name && (
                                    <p className=" text-danger">{formik.errors.bank_account_name}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="bank_account_number" className="col-sm-3 col-form-label  fs-16">Bank Account Number</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="bank_account_number" value={formik.values.bank_account_number} className={`form-control p-2 ${formik.errors.bank_account_number && formik.touched.bank_account_number && "error"}`} id="bank_account_number" placeholder="Insert Bank Account Number" onChange={formik.handleChange} />
                            </div>
                        </div>

                    </>}
                    {senderAddress?.is_dangerous == "1" && <>
                        <p className='fs-16 fw-bold'>Dangerous Goods Details:</p>
                        <div className="mb-3 row">
                            <label htmlFor="identification_number" className="col-sm-3 col-form-label  fs-16">Identification Number</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="identification_number" value={formik.values.identification_number} className={`form-control p-2 ${formik.errors.identification_number && formik.touched.identification_number && "error"}`} id="identification_number" placeholder="Insert Identification Number" onChange={formik.handleChange} />
                                {formik.errors.identification_number && formik.touched.identification_number && (
                                    <p className=" text-danger">{formik.errors.identification_number}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="item_description" className="col-sm-3 col-form-label  fs-16">Item Description</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="item_description" value={formik.values.item_description} className={`form-control p-2 ${formik.errors.item_description && formik.touched.item_description && "error"}`} id="item_description" placeholder="Insert Item Description" onChange={formik.handleChange} />
                                {formik.errors.item_description && formik.touched.item_description && (
                                    <p className=" text-danger">{formik.errors.item_description}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="item_quantity" className="col-sm-3 col-form-label  fs-16">Item Quantity</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="item_quantity" value={formik.values.item_quantity} className={`form-control p-2 ${formik.errors.item_quantity && formik.touched.item_quantity && "error"}`} id="item_quantity" placeholder="Insert Item Quantity" onChange={formik.handleChange} />
                                {formik.errors.item_quantity && formik.touched.item_quantity && (
                                    <p className=" text-danger">{formik.errors.item_quantity}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="item_price" className="col-sm-3 col-form-label  fs-16">Item Price</label>
                            <div className="col-sm-9">
                                <input readOnly type="text" name="item_price" value={formik.values.item_price} className={`form-control p-2 ${formik.errors.item_price && formik.touched.item_price && "error"}`} id="item_price" placeholder="Insert Item Price" onChange={formik.handleChange} />
                                {formik.errors.item_price && formik.touched.item_price && (
                                    <p className=" text-danger">{formik.errors.item_price}</p>
                                )}
                            </div>
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="item_image_url" className="col-sm-3 col-form-label  fs-16">Item Image URL</label>
                            <div className="col-sm-9">
                                <img src={formik.values.item_image_url} alt="Item Image" className="img-fluid rounded" style={{ width: '100px', height: '100px', objectFit: 'cover' }} />
                            </div>
                            {formik.errors.item_image_url && formik.touched.item_image_url && (
                                <p className=" text-danger">{formik.errors.item_image_url}</p>
                            )}
                        </div>
                        <div className="mb-3 row">
                            <label htmlFor="authorzie_letter_url" className="col-sm-3 col-form-label  fs-16">Authorize Letter URL</label>
                            <div className="col-sm-9">
                                <img src={formik.values.authorzie_letter_url} alt="Authorize Letter" className="img-fluid rounded" style={{ width: '100px', height: '100px', objectFit: 'cover' }} />
                                {formik.errors.authorzie_letter_url && formik.touched.authorzie_letter_url && (
                                    <p className=" text-danger">{formik.errors.authorzie_letter_url}</p>
                                )}
                            </div>
                        </div>
                    </>}
                    <div className="mb-3 row">
                        <label htmlFor="parcel_weight_price" className="col-sm-3 col-form-label  fs-16">Weight: {getProductsWeight()}Kg</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="parcel_weight_price" value={formik.values.parcel_weight_price} className={`form-control p-2 ${formik.errors.parcel_weight_price && formik.touched.parcel_weight_price && "error"}`} id="parcel_weight_price" placeholder="RM 0.00" onChange={formik.handleChange} />
                            {formik.errors.parcel_weight_price && formik.touched.parcel_weight_price && (
                                <p className=" text-danger">{formik.errors.parcel_weight_price}</p>
                            )}
                        </div>
                    </div>
                    {(parseFloat(activeOrderData?.payment_method_amount) > 0) && < div className="mb-3 row">
                        <label htmlFor="minimum_payable_amount" className="col-sm-3 col-form-label  fs-16">COD</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="price" value={formik.values.minimum_payable_amount} className={`form-control p-2 ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="RM 0.00" onChange={formik.handleChange} />
                            {formik.errors.minimum_payable_amount && formik.touched.minimum_payable_amount && (
                                <p className=" text-danger">{formik.errors.minimum_payable_amount}</p>
                            )}
                        </div>
                    </div>}
                    {/* <div className="mb-3 row ">
                        <label htmlFor="parcel_name" className="col-sm-3 col-form-label  fs-16">Sub Total</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="parcel_name" value={formik.values.parcel_name} className={`form-control p-2 ${formik.errors.parcel_name && formik.touched.parcel_name && "error"}`} id="parcel_name" placeholder="RM 0.00" onChange={formik.handleChange} />
                            {formik.errors.parcel_name && formik.touched.parcel_name && (
                                <p className=" text-danger">{formik.errors.parcel_name}</p>
                            )}
                        </div>
                    </div> */}
                    <div className="mb-3 row ">
                        <label htmlFor="tax" className="col-sm-3 col-form-label  fs-16">Tax {user?.branch?.tax || 0}%</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="tax" value={formik.values.tax} className={`form-control p-2 ${formik.errors.tax && formik.touched.tax && "error"}`} id="tax" placeholder="RM 0.00" onChange={formik.handleChange} />
                            {formik.errors.tax && formik.touched.tax && (
                                <p className=" text-danger">{formik.errors.tax}</p>
                            )}
                        </div>
                    </div>

                    <div className="mb-3 row">
                        <label htmlFor="price" className="col-sm-3 col-form-label  fs-16">Price</label>
                        <div className="col-sm-9">
                            <input readOnly type="text" name="price" value={formik.values.price} className={`form-control p-2 ${formik.errors.price && formik.touched.price && "error"}`} id="price" placeholder="RM 0.00" onChange={formik.handleChange} />
                            {formik.errors.price && formik.touched.price && (
                                <p className=" text-danger">{formik.errors.price}</p>
                            )}
                        </div>
                    </div>
                    {showItemsTable && (
                        <div className="mb-4">
                            <h4 className="fs-20 fw-bold ">Shipping Items</h4>
                            <div className="table-responsive text-center shadow-sm rounded">
                                <table className="table table-hover mb-0">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="border-0 text-uppercase small fw-bold px-4">Item Name</th>
                                            <th className="border-0 text-uppercase small fw-bold">Quantity</th>
                                            <th className="border-0 text-uppercase small fw-bold">Value {receiverAddress?.country === 'SG' ? '(SGD$)' : '(₱)'}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shippingItems.map((item, index) => (
                                            <tr key={index} className="align-middle">
                                                <td className="px-4">{item?.item_name}</td>
                                                <td>{item?.quantity}</td>
                                                {item?.value && <td>{item?.value?.toFixed(2)}</td>}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className='text-end'>
                        {['PH', 'SG'].includes(receiverAddress?.country) && <button
                            type="button"
                            className='btn btn-primary me-2'
                            onClick={() => setShowItemsTable(!showItemsTable)}
                        >
                            {showItemsTable ? <><i className="bi bi-eye-slash"></i> Shipping Items </> : <><i className="bi bi-eye"></i> Shipping Items </>}
                        </button>}
                        <button
                            type="button"
                            className='btn btn-primary px-4'
                            onClick={() => Router.push(`/logistics/menu/${categorySlug}/checkout`)}
                        >
                            Confirm
                        </button>
                    </div>
                </div>
            </div>}



        </div >
    )
}

export default OrderSummary;