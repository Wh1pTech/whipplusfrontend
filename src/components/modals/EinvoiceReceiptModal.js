import Router, { useRouter } from "next/router";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as     yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { createEinvoiceAction } from "../actions";
import { setActiveOrderData } from "@/redux/auth/user.slice";

const schema = yup.object().shape({
    name: yup.string().required("Name is required"),
    email: yup.string().email("Invalid email format").required("Email is required"),
    mobile: yup.string().required("Mobile is required"),
});

const EinvoiceReceiptModal = () => {
    const [loading, setLoading] = useState(false);
    const [showReceiptPage, setShowReceiptPage] = useState(false);
    const dispatch = useDispatch();
    const router = useRouter();
    const activeOrderData = useSelector(state => state.data.activeOrderData);
    let categorySlug = router.query.category;

    const success = () => {
        console.log("success");
        const modalReferenceElement = document.getElementById('cashReceiptModal');
        const referencemodal = new bootstrap.Modal(modalReferenceElement);// Retrieve the modal instance
        if (referencemodal) {
            referencemodal.show();
        }
    }
    const confirmCheckout = () => {
        setLoading(true);
        const button = document.getElementById('cancelEinvoiceRecRef'); // Access the button by ID
        if (button) {
            button.click(); // Trigger the click event
        }
        setLoading(false);
    }
    const formik = useFormik({
        initialValues: {
            order_id: activeOrderData ? activeOrderData.id : '',
            name: "",
            email: "",
            mobile: ""
        },
        validationSchema: schema,
        onSubmit: (values, actions) => {
            setLoading(true);
            createEinvoiceAction(values, (response, error) => {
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


    return (
        <div className="modal fade modal-xl" id="einvoiceReceiptModal" tabIndex="-1" aria-labelledby="paymentModalLabel" >
            <div className="modal-dialog ">
                {showReceiptPage ? <div className=" container-sm  d-flex  flex-wrap  justify-content-between">
                    <div className="modal-content p-5  text-center">

                        <div className="modal-body mb-2 px-5">
                            <i className="bi bi-check2-circle  check-icon"></i>
                            <p className="fs-2">Einvoice has been sent!</p>
                        </div>
                        <div className=" d-flex flex-row flex-wrap justify-content-center mb-3">
                            <button type="button" className=" btn btn-light bg-white  border  border-light-subtle px-5 py-3 " data-bs-dismiss="modal" onClick={() => success()} >Done</button>
                        </div>
                    </div>
                </div> :
                    <form onSubmit={formik.handleSubmit} className=" container-sm  d-flex  flex-wrap  justify-content-between">
                        <div className="modal-content p-3  text-center">

                            <div className="modal-body mb-3 px-5">

                                <p className="fs-2">Enter Customer Name, Email and Mobile</p>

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
                                    <div className="flex-fill">
                                        <div className="form-floating">
                                            <input type="text"
                                                style={{ maxWidth: "100%", textAlign: 'center' }}
                                                className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.mobile && formik.touched.mobile && "is-invalid"}`}
                                                id="mobile"
                                                placeholder="0123456789"
                                                name="mobile"

                                                value={formik.values.mobile}
                                                onChange={formik.handleChange}
                                            />
                                            <label htmlFor="mobile">Mobile</label>
                                        </div>
                                        {formik.errors.mobile && formik.touched.mobile && (
                                            <p className=" text-danger">{formik.errors.mobile}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                                <button type="button" id="cancelEinvoiceRecRef" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" onClick={() => success()}>Cancel</button>
                                <button type="submit" disabled={loading} className=" btn btn-light bg-white  border  border-light-subtle px-5 py-3 " >{loading ? "Loading..." : "Generate"}</button>
                            </div>
                        </div>
                    </form>}
            </div>
        </div>
    )
}
export default EinvoiceReceiptModal;