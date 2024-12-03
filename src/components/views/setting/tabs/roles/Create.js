


import React, { useState } from 'react'
import { useFormik } from 'formik';
import * as yup from 'yup';
import { createRoleAction, updateRoleAction } from '@/components/actions/RoleActions';
import Router from 'next/router';
import Select from 'react-select';

const schema = yup.object().shape({
    name: yup.string().required('Name is a required field'),
    permissions: yup.array().of(
        yup.object().shape({
            value: yup.number().required('Permission is a required field'),
            label: yup.string().required('Permission is a required field'),
        })
    ).required('Permission is a required field'),
});


const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const AddRoles = ({ currentRole, setShowEdit, updateTable }) => {
    const [options, setOptions] = useState(currentRole?.permissions?.map((el) => {
        return {
            value: el.id,
            label: el?.name,
        }
    }));



    const formik = useFormik({
        initialValues: {
            name: currentRole.name || "",
            permissions: null,
        },
        validationSchema: schema,
        enableReinitialize: true,
        onSubmit: (values, actions) => {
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
            <form onSubmit={formik.handleSubmit} className=''>
                <div className="d-flex flex-column  align-items-center">
                    <div className=' d-flex align-items-center col-12'>
                        <label htmlFor="name" className="col-2">Name</label>
                        <div className="col-4">
                            <input type="text" name="name" className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter role name" onChange={formik.handleChange} value={formik.values.name} />
                            {formik.errors.name && formik.touched.name && (
                                <p className="text-danger">{formik.errors.name}</p>
                            )}
                        </div>
                    </div>
                    <div className='mt-5 align-items-center col-12 d-flex'>
                        <label htmlFor="permissions" className='col-2'>Permissions</label>
                        <div className="col-sm-4 ">
                            <Select
                                type="text"
                                styles={customStyles}
                                name="permissions"
                                className={`form-control  p-2  ${formik.errors.permissions && formik.touched.permissions && "error"}`}
                                id="permissions"
                                placeholder="Permissions"
                                isMulti
                                value={
                                    formik.values.permissions
                                }
                                onChange={(e) => {
                                    formik.setFieldValue('permissions', e)
                                }}
                                options={options}
                            />
                            {formik.errors.permissions && formik.touched.permissions && (
                                <p className="text-danger">{formik.errors.permissions}</p>
                            )}
                        </div>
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