import React,{ useState } from 'react'
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Input } from 'rsuite';
import 'rsuite/DatePicker/styles/index.css';
const schema=Yup.object().shape({
    phone_number: Yup.string().required('Phone number is Required'),
});
const schema2=Yup.object().shape({
    name: Yup.string().required('Name is Required'),
    phone_number: Yup.string().required('phone number is Required'),
    birthday: Yup.string().required('birthday is Required'),
});

function getConfirmCustomer(
    formik2
) {

    return <> <h4 className='text-center'>Please Confirm this is Current Customer</h4>
        <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
            <form className='d-flex flex-column gap-4' onSubmit={formik2.handleSubmit} >
                <div className=''>
                    <label className='my-2 text-secondary'>Registered Name</label>
                    <div>
                        <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-2 px-5' name='name' onChange={formik2.handleChange} value={formik2.values.name} />
                        {formik2.errors.name&&formik2.touched.name&&<p className='text-danger'>{formik2.errors.name}</p>}
                    </div>
                </div>
                <div>
                    <label className='my-2 text-secondary'>Registered Phone Number</label>
                    <div>
                        <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-2 px-5' name='phone_number' onChange={formik2.handleChange} value={formik2.values.phone_number} />
                        {formik2.errors.phone_number&&formik2.touched.phone_number&&<p className='text-danger'>{formik2.errors.phone_number}</p>}
                    </div>
                </div>
                <div className='d-flex flex-column'>
                    <label className='my-2 text-secondary'>Birthday</label>
                    <Input type='date' />
                </div>
            </form>
        </div>
    </>
}


const AddCustomer=() => {
    const [loading,setLoading]=useState(false);
    const [confirmCustomer,setConfirmCustomer]=useState(false);
    const formik=useFormik({
        initialValues: {
            phone_number: '',
        },
        validationSchema: schema,
        onSubmit: values => {
            setLoading(true);
            console.log(values);
            setLoading(false);
        },
    });
    const formik2=useFormik({
        initialValues: {
            name: '',
            phone_number: '',
            birthday: '',
        },
        validationSchema: schema2,
        onSubmit: values => {
            console.log(values);
        },
    });
    return (
        <div className="modal modal-lg fade " id="customerAddModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-labelledby="customerAddModal" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-body">
                        <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
                            <div className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-5'>
                                {!confirmCustomer&&<><h4 className='text-center'>Enter New Customer Phone Number</h4>
                                    <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
                                        <form onSubmit={formik.handleSubmit}>
                                            <input type='text' className='rounded bg-light  outline-0 border border-1 border-secondary  py-3 px-5' name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />

                                        </form>

                                    </div></>}
                                {
                                    confirmCustomer&&getConfirmCustomer(formik2)
                                }
                            </div>

                            <div className=' d-flex gap-3 justify-content-between'>
                                <button type="button" class="btn btn-light px-5" data-bs-dismiss="modal">Cancel</button>
                                {!confirmCustomer&&<button className='btn btn-light  px-5' disabled={loading} onClick={() => setConfirmCustomer(true)}>Continue</button>}
                                {confirmCustomer&&<button className='btn    bg-success-light  px-5' disabled={loading} onClick={() => setConfirmCustomer(true)}>Confirm</button>}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddCustomer