


import React from 'react'
import { useFormik } from 'formik';
import * as yup from 'yup';
import { createRoleAction, updateRoleAction } from '@/components/actions/RoleActions';
import Router from 'next/router';

const schema = yup.object().shape({
    name: yup.string().required('Name is a required field'),
});


const AddRoles = ({ currentRole, setShowEdit, updateTable }) => {
    const formik = useFormik({
        initialValues: {
            name: currentRole.name || "",
        },
        validationSchema: schema,
        onSubmit: (values, actions) => {
            console.log(values);
            let payload = {
                name: values.name,
                guard_name: "api",
            }
            actions.setSubmitting(true);
            if (currentRole.id) {
                updateRoleAction(currentRole.id, payload, (response, err) => {
                    if (response) {
                        setShowEdit(false);
                        actions.setSubmitting(false);
                        updateTable();
                    } else {
                        console.log(err);
                    }
                });
            } else {
                createRoleAction(payload, (response, err) => {
                    if (response) {
                        setShowEdit(false);
                        actions.setSubmitting(false);
                        updateTable();
                    } else {
                        console.log(err);
                    }
                });
            }
        }

    });
    return (
        <div>
            <button className="btn btn-primary my-5" onClick={() => setShowEdit(false)}>Back</button>
            <form onSubmit={formik.handleSubmit}>
                <div className="d-flex flex-row align-items-center">
                    <label htmlFor="name" className="col-sm-1 col-form-label  fs-14">Name</label>
                    <div className="col-sm-8">
                        <input type="text" name="name" className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter role name" onChange={formik.handleChange} value={formik.values.name} />
                        {formik.errors.name && formik.touched.name && (
                            <p className="text-danger">{formik.errors.name}</p>
                        )}
                    </div>
                </div>
                <div className='d-flex align-items-center justify-content-end mt-3'>
                    <button type="submit" className="btn btn-primary mt-3">Submit</button>
                </div>


            </form>
        </div>


    )
}

export default AddRoles;