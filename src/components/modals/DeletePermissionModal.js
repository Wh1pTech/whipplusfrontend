import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { DeleteAccessPermissionAction } from "../actions";

const schema = yup.object().shape({
    email: yup.string().email("Invalid email format").required("Email is required"),
});

const DeletePermissionModal = ({ show, onClose, currentUser }) => {
    const [loading, setLoading] = useState(false);
    console.log(currentUser);

    const formik = useFormik({
        initialValues: {
        },
        onSubmit: async (values, actions) => {
            console.log(values, show);
            setLoading(true);
            DeleteAccessPermissionAction(show, (response, err) => {
                console.log(response, err);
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
                                <div className="">
                                    <h5 className="text-center mb-2">Delete Permission</h5>
                                    <p className="text-center">Are you sure you want to delete this permission?</p>
                                </div>
                                <form onSubmit={formik.handleSubmit} className="w-100">
                                    <div className="d-flex gap-2 justify-content-center">
                                        <button
                                            type="submit"
                                            className="btn btn-primary px-5"
                                            disabled={loading || !formik.isValid}
                                        >
                                            {loading ? "Sending..." : "Yes"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary px-5"
                                            onClick={onClose}
                                            disabled={loading}
                                        >
                                            No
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

export default DeletePermissionModal; 