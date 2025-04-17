import Router from "next/router";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as yup from "yup";
import { saveOrderAction } from "../actions/OrderActions";
import { cardTypeOptions, processorTypeOptions } from "../constants/AppConstant";
import Select from "react-select";
import { setActiveOrderData, setOrders } from "@/redux/auth/user.slice";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const schema = yup.object().shape({
    reference_number: yup.string().required('Reference number is required'),
    card_type: yup.string().required('Card type is required'),
    processor_type: yup.string().required('Processor type is required'),
});

const PaymentReferenceModal = () => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const activeOrderData = useSelector(state => state.data.activeOrderData);

    const formik = useFormik({
        initialValues: {
            reference_number: '',
            card_type: 'debit_card',
            processor_type: 'visa',
        },
        validationSchema: schema,
        onSubmit: (values, actions) => {
            setLoading(true);
            const payload = {
                transaction_reference_number: values.reference_number,
                // order_id: activeOrderData.id,
                payment_status: "paid",
                payment_method: "card",
                card_type: values.card_type,
                processor_type: values.processor_type,
            }

            saveOrderAction(payload, (response) => {
                if (response) {
                    dispatch(setActiveOrderData(response.data));
                    if (response.orders) {
                        dispatch(setOrders(response.orders));
                    }
                    const button = document.getElementById('cancelPaymentRef');
                    if (button) {
                        button.click();
                    }
                    const modalReferenceElement = document.getElementById('cashReceiptModal');
                    const referencemodal = new bootstrap.Modal(modalReferenceElement);
                    if (referencemodal) {
                        referencemodal.show();
                    }
                    actions.resetForm();
                } else {
                    toast.error('Failed to save order');
                }
                setLoading(false);
            });
        }
    });

    return (
        <div className="modal fade modal-xl" id="paymentReferenceModal" tabIndex="-1" aria-labelledby="paymentModalLabel">
            <div className="modal-dialog">
                <div className="modal-content p-3 text-center">
                    <form onSubmit={formik.handleSubmit}>
                        <div className="modal-body mb-3 px-5">
                            <p className="fs-2">Please insert the reference Number</p>
                            <div className='d-flex flex-column flex-wrap text-start mb-4'>
                                <label htmlFor="reference_number" className="mb-2">Reference Number</label>
                                <input
                                    type="text"
                                    id="reference_number"
                                    name="reference_number"
                                    className={`form-control w-100 payment-key-box fs-4 ${formik.errors.reference_number && formik.touched.reference_number ? 'is-invalid' : ''
                                        }`}
                                    style={{ maxWidth: "100%", textAlign: 'center' }}
                                    value={formik.values.reference_number}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                />
                                {formik.errors.reference_number && formik.touched.reference_number && (
                                    <div className="invalid-feedback text-start">
                                        {formik.errors.reference_number}
                                    </div>
                                )}
                            </div>
                            <div className="d-flex flex-row flex-wrap  gap-4">
                                <div className="mb-3 d-flex flex-column col-2 text-start gap-2">
                                    <label htmlFor="card_type" className="col-form-label  fs-16">Card Type</label>
                                    <div className="">
                                        <Select
                                            type="text"
                                            styles={customStyles}
                                            name="card_type"
                                            className={`form-control-  p-2-  ${formik.errors.card_type && formik.touched.card_type && "error"}`}
                                            id="card_type"
                                            placeholder="Select Card Type"
                                            value={cardTypeOptions.filter(e => e.value == formik?.values?.card_type)}
                                            onChange={(e) => {
                                                formik.setFieldValue('card_type', e.value)
                                            }}
                                            options={cardTypeOptions}
                                        />
                                        {formik.errors.card_type && formik.touched.card_type && (
                                            <p className=" text-danger">{formik.errors.card_type}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-3 d-flex flex-column col-2  text-start gap-2">
                                    <label htmlFor="processor_type" className="col-form-label  fs-16">Processor Type</label>
                                    <div className="">
                                        <Select
                                            type="text"
                                            styles={customStyles}
                                            name="processor_type"
                                            className={`form-control-  p-2-  ${formik.errors.processor_type && formik.touched.processor_type && "error"}`}
                                            id="processor_type"
                                            placeholder="Select Processor Type"
                                            value={processorTypeOptions.filter(e => e.value == formik?.values?.processor_type)}
                                            onChange={(e) => {
                                                formik.setFieldValue('processor_type', e.value)
                                            }}
                                            options={processorTypeOptions}
                                        />
                                        {formik.errors.processor_type && formik.touched.processor_type && (
                                            <p className=" text-danger">{formik.errors.processor_type}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="d-flex flex-row flex-wrap gap-2  mt-auto justify-content-center mb-3">
                                <button
                                    type="button"
                                    id="cancelPaymentRef"
                                    className="btn btn-light bg-white px-5 py-3 border border-light-subtle"
                                    data-bs-dismiss="modal"
                                    onClick={() => formik.resetForm()}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !formik.isValid}
                                    className="btn bg-success-light px-5 py-3"
                                >
                                    {loading ? "Loading..." : "Confirm"}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PaymentReferenceModal;