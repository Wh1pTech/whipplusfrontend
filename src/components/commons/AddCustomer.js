import React,{ useState } from 'react'
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Input } from 'rsuite';
import { createCustomerAction } from '../actions';


const schema=Yup.object().shape({
    phone_number: Yup.string().required('Phone number is Required'),
});
const schema2=Yup.object().shape({
    name: Yup.string().required('Name is Required'),
    phone_number: Yup.string().required('phone number is Required'),
    dob: Yup.date().required('Birthday is Required'),
});

function getConfirmCustomer(
    formik,
    setConfirmCustomer
) {

    return <>
        <h4 className='text-center'>Please Confirm this is Current Customer</h4>
        <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
            <form className='d-flex flex-column gap-4' onSubmit={formik.handleSubmit} >
                <div className=''>
                    <label className='my-2 text-secondary'>Registered Name</label>
                    <div>
                        <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-2 px-5' name='name' onChange={formik.handleChange} value={formik.values.name} />
                        {formik.errors.name&&formik.touched.name&&<p className='text-danger'>{formik.errors.name}</p>}
                    </div>
                </div>
                <div>
                    <label className='my-2 text-secondary'>Registered Phone Number</label>
                    <div>
                        <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-2 px-5' name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />
                        {formik.errors.phone_number&&formik.touched.phone_number&&<p className='text-danger'>{formik.errors.phone_number}</p>}
                    </div>
                </div>
                <div className='d-flex flex-column'>
                    <label className='my-2 text-secondary' htmlFor='dob' >Birthday</label>
                    <Input type='date' id="dob" name='dob' value={formik.values.dob} onChange={(e) => {
                        console.log("*****e",e);
                        formik.setFieldValue('dob',e);
                    }} />
                    {
                        formik.errors.dob&&formik.touched.dob&&<p className='text-danger'>{formik.errors.dob}</p>
                    }
                </div>

                <div className=' d-flex gap-3 justify-content-between'>
                    <button type="button" className="btn btn-light px-5" data-bs-dismiss="modal" id="closeCustomerModal"
                        onClick={() => setConfirmCustomer(false)}>Cancel</button>
                    <button disabled={formik.isSubmitting} className='btn    bg-success-light  px-5' type='submit'>{
                        formik.isSubmitting? 'loading...':'Confirm'
                    }</button>
                </div>
            </form>
        </div>
    </>
}


const AddCustomer=({
    setCurrentCustomer
}) => {

    const [confirmCustomer,setConfirmCustomer]=useState(false);
    const [customerDetail,setCustomerDetail]=useState(localStorage.getItem('customer'));


    const formik=useFormik({
        initialValues: {
            name: customerDetail&&customerDetail.name? customerDetail.name:'',
            phone_number: customerDetail&&customerDetail.phone_number? customerDetail.phone_number:'',
            dob: customerDetail&&customerDetail.dob? customerDetail.dob:'',
        },
        validationSchema: confirmCustomer? schema2:schema,
        enableReinitialize: true,
        onSubmit: values => {
            localStorage.removeItem('customer');
            createCustomerAction(values,(response,error) => {
                if (response) {
                    localStorage.setItem('customer',JSON.stringify(response?.data));
                    setCustomerDetail(response?.data);
                    setCurrentCustomer(response?.data);
                    if (confirmCustomer) {
                        window.location.reload();
                        document.getElementById('closeCustomerModal')?.click();
                    }
                    setConfirmCustomer(true);
                    formik.setSubmitting(false);
                }
                else {
                    formik.setSubmitting(false);

                }
            }
            );

        },
    });

    console.log("******values",formik.values);
    return (
        <div className="modal modal-lg fade " id="customerAddModal" data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="customerAddModal" >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-body">
                        <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
                            {!confirmCustomer&&<form onSubmit={formik.handleSubmit} className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-4'>
                                <h4 className='text-center'>Enter New Customer Phone Number</h4>
                                <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
                                    <div >
                                        <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-3 px-5 ' name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />
                                        {formik.errors.phone_number&&formik.touched.phone_number&&<p className='text-danger'>{formik.errors.phone_number}</p>}
                                    </div>
                                </div>
                                <div className=' d-flex gap-3 justify-content-between'>
                                    <button type="button" className="btn btn-light px-5" data-bs-dismiss="modal" onClick={() => setConfirmCustomer(false)}>Cancel</button>
                                    <button className='btn btn-light  px-5' type='submit' disabled={formik.isSubmitting}>{
                                        formik.isSubmitting? 'loading...':'Continue'
                                    }</button>
                                </div>
                            </form>}
                            {
                                confirmCustomer&&getConfirmCustomer(formik,setConfirmCustomer)
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddCustomer