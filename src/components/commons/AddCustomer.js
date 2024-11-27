import React,{ useState } from 'react'
import { useFormik } from 'formik';
import * as Yup from 'yup';
const schema=Yup.object().shape({
    phone_number: Yup.string().required('Required'),
});
const AddCustomer=() => {
    const [loading,setLoading]=useState(false);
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
    return (
        <div className="modal modal-lg fade " id="customerAddModal" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-labelledby="customerAddModal" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">

                    <div className="modal-body">
                        <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
                            <div className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-5'>
                                <h2 className='text-center'>Enter New Customer Phone Number</h2>
                                <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
                                    <form onSubmit= {formik.handleSubmit}>
                                        <input type='text' className='bg-light  outline-0 border border-1 border-secondary  py-3 px-5' name='phone_number' onChange={formik.handleChange} value={formik.values.phone_number} />
                                    </form>
                                </div>
                            </div>

                            <div className=' d-flex gap-3 justify-content-between'>
                                <button type="button" class="btn btn-light px-5" data-bs-dismiss="modal">Cancel</button>
                                <button className='btn btn-light  px-5' disabled={loading} onClick={() => setOpen(false)}>Continue</button>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddCustomer