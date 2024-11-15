
import React, { useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";

const schema = yup.object().shape({
    name: yup.string().required(' Name is a required field'),
    email: yup.email().required(' Email is a required field'),
    role: yup.string().required(' Role is a required field'),
    mobile_number: yup.string().required(' Mobile Number is a required field'),
});

function UpdateUser({ setShowEdit, showEdit, userId, updateTable }) {

    const formik = useFormik({
        initialValues: {
            name: "",
            email: "",
            role: "",
            mobile_number: ""
        },
        validationSchema: schema,
        onSubmit: (values) => {
            let payload = values

        }
    });

    return (
        <div className="container">
            <div>
                <h3 className="fs-18">User</h3>
            </div>
            <form onSubmit={formik.handleSubmit}>
                <hr className="py-2" />
                <div className="mb-3 row">
                    <label htmlFor="current_password" className="col-sm-4 col-form-label  fs-14">Change Password</label>
                    <div className="col-sm-8 password-section">
                        <input type='text' name="current_password" class={`form-control p-2 ${formik.errors.current_password && formik.touched.current_password && "error"}`} id="current_password" placeholder="Enter current password" onChange={formik.handleChange} />
                        {formik.errors.current_password && formik.touched.current_password && (
                            <p className="text-end text-danger">{formik.errors.current_password}</p>
                        )}
                    </div>
                </div>
                <div className="my-5 text-end">
                    <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle">Cancel</button>
                    <button type="submit" className="btn btn-primary px-3 ms-3">Save</button>
                </div>
            </form >
        </div >
    );
}
export default UpdateUser;