import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Input } from 'rsuite';
import { createCustomerAction } from '../actions';


const schema = Yup.object().shape({
    phone_number: Yup.string().required('Phone number is Required'),
});
const schema2 = Yup.object().shape({
    name: Yup.string().required('Name is Required'),
    phone_number: Yup.string().required('phone number is Required'),
    dob: Yup.date().required('Birthday is Required'),
});

const getConfirmCustomer = (formik, setConfirmCustomer, loading, setLoading) => {
    return <>
        <h4 className='text-center'>Please Confirm this is Current Customer</h4>
        <form className='d-flex flex-column flex-wrap col-sm-6   align-items-center justify-content-center  gap-4' onSubmit={formik.handleSubmit} >
            <div className='w-100'>
                <label className='my-2 text-secondary'>Registered Name</label>
                <input type='text'
                    style={{ maxWidth: "100%", textAlign: 'center' }}
                    className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.name && formik.touched.name && "is-invalid"}`}
                    name='name' onChange={formik.handleChange} value={formik.values.name} />
                {formik.errors.name && formik.touched.name && <p className='text-danger'>{formik.errors.name}</p>}
            </div>

            <div className='w-100'>
                <label className='my-2 text-secondary'>Registered Phone Number</label>
                <input type='text'
                    style={{ maxWidth: "100%", textAlign: 'center' }}
                    className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.phone_number && formik.touched.phone_number && "is-invalid"}`}
                    name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />
                {formik.errors.phone_number && formik.touched.phone_number && <p className='text-danger'>{formik.errors.phone_number}</p>}
            </div>
            <div className='d-flex flex-column w-100'>
                <label className='my-2 text-secondary'
                    htmlFor='dob' >Birthday</label>
                <Input
                    type='date'
                    style={{ maxWidth: "100%", textAlign: 'center' }}
                    className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.dob && formik.touched.dob && "is-invalid"}`}
                    id="dob" name='dob' value={formik.values.dob} onChange={(e) => {
                        formik.setFieldValue('dob', e);
                    }} />
                {
                    formik.errors.dob && formik.touched.dob && <p className='text-danger'>{formik.errors.dob}</p>
                }
            </div>

            <div className=' d-flex gap-3 justify-content-between'>
                <button type="button" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal" id="closeCustomerModal"
                    onClick={() => {
                        setConfirmCustomer(false);
                        setLoading(false);
                    }}>Cancel</button>
                <button disabled={formik.isSubmitting || loading} className='btn  bg-success-light px-5 py-3 ' type='submit'>{
                    formik.isSubmitting || loading ? 'loading...' : 'Confirm'
                }</button>
            </div>
        </form>
    </>
};
const AddCustomer = ({ currentCustomer, setCurrentCustomer, confirmCustomer, setConfirmCustomer, cartItemsData }) => {

    const [customerDetail, setCustomerDetail] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (cartItemsData && cartItemsData?.customer) {
            setCustomerDetail(cartItemsData?.customer);
        }
    }, [cartItemsData]);

    const formik = useFormik({
        initialValues: {
            name: customerDetail && customerDetail.name ? customerDetail.name : '',
            phone_number: customerDetail && customerDetail.phone_number ? customerDetail.phone_number : '',
            dob: customerDetail && customerDetail.dob ? customerDetail.dob : '',
        },
        validationSchema: confirmCustomer ? schema2 : schema,
        enableReinitialize: true,
        onSubmit: values => {
            setLoading(true);
            createCustomerAction(values, (response, error) => {
                if (response) {
                    setCustomerDetail(response?.data);
                    setCurrentCustomer(currentCustomer + 1);
                    if (confirmCustomer) {
                        document.getElementById('closeCustomerModal')?.click();
                    }
                    setConfirmCustomer(true);
                    formik.setSubmitting(false);
                    setLoading(false);
                }
                else {
                    formik.setSubmitting(false);
                    setLoading(false);
                }
            }
            );

        },
    });

    return (
        <div className="modal modal-lg fade " id="customerAddModal" data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="customerAddModal" >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-body">
                        <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
                            {!confirmCustomer && <form onSubmit={formik.handleSubmit} className='  d-flex flex-column  justify-content-center align-items-center gap-4'>
                                <h4 className='text-center'>Enter New Customer Phone Number</h4>
                                <div className='w-100'>
                                    <input type='text'
                                        className={`form-control  payment-key-box fs-4 w-100  ${formik.errors.phone_number && formik.touched.phone_number && "is-invalid"}`}
                                        style={{ maxWidth: "100%", textAlign: 'center' }}
                                        name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />
                                    {formik.errors.phone_number && formik.touched.phone_number && <p className='text-danger'>{formik.errors.phone_number}</p>}
                                </div>
                                <div className=' d-flex flex-row gap-3 justify-content-between w-100'>
                                    <button type="button" className="flex-grow-1 btn btn-light bg-white  border  border-light-subtle px-5 py-3" data-bs-dismiss="modal" onClick={() => setConfirmCustomer(false)}>Cancel</button>
                                    <button className='flex-grow-1 btn btn-light bg-white  border  border-light-subtle px-5 py-3 ' type='submit' disabled={formik.isSubmitting || loading}>{
                                        formik.isSubmitting || loading ? 'loading...' : 'Continue'
                                    }</button>
                                </div>
                            </form>}
                            {
                                confirmCustomer && getConfirmCustomer(formik, setConfirmCustomer, loading, setLoading)
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddCustomer