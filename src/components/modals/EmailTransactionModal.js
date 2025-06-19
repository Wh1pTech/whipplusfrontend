import Router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as     yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { sendCustomerInvoiceAction } from "../actions";
import { setActiveOrderData } from "@/redux/auth/user.slice";

const schema = yup.object().shape({
    name: yup.string().required("Name is required"),
    email: yup.string().email("Invalid email format").required("Email is required"),
});

const EmailTransactionModal = ({ transactionData, show, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [showReceiptPage, setShowReceiptPage] = useState(false);
    const dispatch = useDispatch();
    const router = useRouter();


    const formik = useFormik({
        initialValues: {
            order_id: transactionData ? transactionData.order.id : '',
            name: "",
            email: ""
        },
        validationSchema: schema,
        onSubmit: (values, actions) => {
            setLoading(true);
            sendCustomerInvoiceAction(values, (response, error) => {
                if (response) {
                    formik.setSubmitting(false);
                    setShowReceiptPage(true);
                    setLoading(false);
                } else {
                    formik.setSubmitting(false);
                    setLoading(false);

                }
            }
            );



        }
    });
    useEffect(() => {
        if (show) {
            const modalReferenceElement = document.getElementById('emailTransactionModal');
            const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
            if (referencemodal) {
                referencemodal.show();
            }
        }
    }, [show]);

    const handleClose = () => {
        onClose();
    }
    const handleClickOutside = (event) => {
        const modalElement = document.getElementById("emailTransactionModal");
        if (modalElement && !modalElement.contains(event.target)) {
            onClose();
        }
    };

    useEffect(() => {
        if (show) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [show]);
    return (
        <div className="modal fade modal-xl" id="emailTransactionModal" tabIndex="-1" aria-labelledby="paymentModalLabel" >
            <div className="modal-dialog ">
                {showReceiptPage ? <div className=" container-sm  d-flex  flex-wrap  justify-content-between">
                    <div className="modal-content p-5  text-center">

                        <div className="modal-body mb-2 px-5">
                            <i className="bi bi-check2-circle  check-icon"></i>
                            <p className="fs-2">Receipt has been sent!</p>
                        </div>
                        <div className=" d-flex flex-row flex-wrap justify-content-center mb-3">
                            <button type="button" className=" btn btn-light bg-white  border  border-light-subtle px-5 py-3 " data-bs-dismiss="modal" onClick={() => handleClose()} >Done</button>
                        </div>
                    </div>
                </div> :
                    <form onSubmit={formik.handleSubmit} className=" container-sm  d-flex  flex-wrap  justify-content-between">
                        <div className="modal-content p-3  text-center">

                            <div className="modal-body mb-3 px-5">

                                <p className="fs-2">Enter Customer Name and Email</p>

                                <div className='d-flex flex-row flex-wrap gap-3 justify-content-center mb-4'>
                                    <div className="flex-fill">
                                        <div className="form-floating">
                                            <input type="text"
                                                style={{ maxWidth: "100%", textAlign: 'center' }}
                                                className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.name && formik.touched.name && "is-invalid"}`}
                                                id="name"
                                                placeholder="Adam"
                                                name="name"

                                                value={formik.values.name}
                                                onChange={formik.handleChange}
                                            />
                                            <label htmlFor="name">Name</label>
                                        </div>
                                        {formik.errors.name && formik.touched.name && (
                                            <p className=" text-danger">{formik.errors.name}</p>
                                        )}
                                    </div>
                                    <div className="flex-fill">
                                        <div className="form-floating">
                                            <input type="email"
                                                style={{ maxWidth: "100%", textAlign: 'center' }}
                                                className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.email && formik.touched.email && "is-invalid"}`}
                                                id="email"
                                                placeholder="abc@mail.com"
                                                name="email"

                                                value={formik.values.email}
                                                onChange={formik.handleChange}
                                            />
                                            <label htmlFor="name">Email</label>
                                        </div>
                                        {formik.errors.email && formik.touched.email && (
                                            <p className=" text-danger">{formik.errors.email}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                                <button disabled={loading || formik.isSubmitting} type="button" id="cancelEmailRecRef" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                                <button type="submit" disabled={loading || formik.isSubmitting} className=" btn btn-light bg-white  border  border-light-subtle px-5 py-3 " >{loading || formik.isSubmitting ? "Loading..." : "Send"}</button>
                            </div>
                        </div>
                    </form>}
            </div>
        </div>
    )
}
export default EmailTransactionModal;