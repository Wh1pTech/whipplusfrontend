import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { SetAccessPermissionAction, ViewUsersAction } from "../actions";

const schema = yup.object().shape({
    email: yup.string().email("Invalid email format").required("Email is required"),
});

const AccessPermissionModal = ({ show, onClose, currentUser }) => {
    const [loading, setLoading] = useState(false);
console.log(currentUser);

    const formik = useFormik({
        initialValues: {
            email: "",
            branch_id: currentUser?.branch_id || "",
        },
        validationSchema: schema,
        onSubmit: async (values, actions) => {
            setLoading(true);
            SetAccessPermissionAction(values, (response, err) => {
                if (response) {
                    onClose();
                    setLoading(false);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });
        }
    });


    return (
        <>
            {show && (
                <div
                    className="modal-backdrop fade show"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 1040
                    }}
                ></div>
            )}
            <div className={`modal fade ${show ? 'show' : ''}`}
                style={{
                    display: show ? 'block' : 'none',
                    zIndex: 9999999
                }}
                id="accessPermissionModal"
                tabIndex="-1"
                aria-labelledby="accessPermissionModalLabel"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}>
                <div className="modal-dialog modal-md modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-body p-4">
                            <div className="d-flex flex-column align-items-center gap-3">
                                <h5 className="text-center mb-0">Access Permission</h5>
                                <form onSubmit={formik.handleSubmit} className="w-100">
                                    <div className="mb-3">
                                        <div className="form-group">
                                            <label htmlFor="email" className="form-label">Email</label>
                                            <input
                                                type="email"
                                                className={`form-control ${formik.errors.email && formik.touched.email ? 'is-invalid' : ''}`}
                                                id="email"
                                                name="email"
                                                placeholder="Enter email"
                                                value={formik.values.email}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                            />
                                        </div>
                                        {formik.errors.email && formik.touched.email && (
                                            <div className="invalid-feedback">
                                                {formik.errors.email}
                                            </div>
                                        )}
                                    </div>

                                    <div className="d-flex gap-2 justify-content-end">
                                        <button
                                            type="button"
                                            className="btn btn-light"
                                            onClick={onClose}
                                            disabled={loading}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={loading || !formik.isValid}
                                        >
                                            {loading ? "Sending..." : "Save"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AccessPermissionModal; 