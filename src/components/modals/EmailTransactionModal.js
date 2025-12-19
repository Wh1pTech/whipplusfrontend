'use client';

import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { sendCustomerInvoiceAction } from "../actions";
import Modal from "../common/Modal";

// 1. Validation Schema (Moved outside component for stability)
const validationSchema = yup.object().shape({
    name: yup.string().required("Name is required"),
    email: yup.string().email("Invalid email format").required("Email is required"),
});

export default function EmailTransactionModal({ transactionData, show, onClose }) {
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // 2. Simplified Form Handling
    const formik = useFormik({
        initialValues: {
            order_id: transactionData?.order?.id || '',
            name: "",
            email: ""
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: async (values) => {
            setLoading(true);
            
            // Assuming sendCustomerInvoiceAction accepts a callback, but async/await is cleaner if your action supports it.
            // Keeping callback style to match your existing pattern:
            sendCustomerInvoiceAction(values, (response) => {
                setLoading(false);
                if (response) {
                    setIsSuccess(true);
                }
            });
        }
    });

    // Reset state when modal opens/closes
    useEffect(() => {
        if (!show) {
            // Delay reset slightly to avoid UI flickering while modal fades out
            const timer = setTimeout(() => {
                setIsSuccess(false);
                formik.resetForm();
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [show]);

    const handleClose = () => {
        onClose();
        // Reset happens in useEffect when show becomes false
    };

    return (
        <Modal show={show} onClose={handleClose} size="xl" closeOnBackdrop={false}>
            {isSuccess ? (
                <SuccessView onClose={handleClose} />
            ) : (
                <EmailForm 
                    formik={formik} 
                    loading={loading} 
                    onCancel={handleClose} 
                />
            )}
        </Modal>
    );
}

// --- Sub-Components for Cleaner JSX ---

const SuccessView = ({ onClose }) => (
    <div className="p-5 text-center">
        <div className="mb-4">
            <i className="bi bi-check2-circle text-success" style={{ fontSize: '4rem' }}></i>
            <h2 className="mt-3">Receipt has been sent!</h2>
        </div>
        <button
            type="button"
            className="btn btn-outline-secondary px-5 py-2"
            onClick={onClose}
        >
            Done
        </button>
    </div>
);

const EmailForm = ({ formik, loading, onCancel }) => (
    <form onSubmit={formik.handleSubmit} className="p-4 text-center">
        <h2 className="mb-4 fs-3">Enter Customer Name and Email</h2>

        <div className="row g-3 justify-content-center mb-4">
            <div className="col-md-6">
                <FloatingInput 
                    id="name" 
                    label="Name" 
                    placeholder="Adam" 
                    formik={formik} 
                />
            </div>
            <div className="col-md-6">
                <FloatingInput 
                    id="email" 
                    type="email"
                    label="Email" 
                    placeholder="abc@mail.com" 
                    formik={formik} 
                />
            </div>
        </div>

        <div className="d-flex gap-3 justify-content-center">
            <button
                type="button"
                disabled={loading}
                className="btn btn-outline-secondary px-5 py-2"
                onClick={onCancel}
            >
                Cancel
            </button>
            <button
                type="submit"
                disabled={loading}
                className="btn btn-primary px-5 py-2"
            >
                {loading ? (
                    <span><span className="spinner-border spinner-border-sm me-2"></span>Sending...</span>
                ) : "Send"}
            </button>
        </div>
    </form>
);

// --- Reusable Input Component ---
const FloatingInput = ({ id, label, type = "text", placeholder, formik }) => {
    const isInvalid = formik.touched[id] && formik.errors[id];
    
    return (
        <div className="text-start">
            <div className="form-floating">
                <input
                    id={id}
                    name={id}
                    type={type}
                    placeholder={placeholder}
                    className={`form-control ${isInvalid ? "is-invalid" : ""}`}
                    value={formik.values[id]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                />
                <label htmlFor={id}>{label}</label>
            </div>
            {isInvalid && <div className="invalid-feedback d-block">{formik.errors[id]}</div>}
        </div>
    );
};
