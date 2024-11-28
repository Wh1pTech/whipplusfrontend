import React, { useEffect, useState } from 'react'
import { useFormik } from 'formik';
import * as yup from 'yup';
import { getDocuments } from '@/components/actions/DocumentActions';

const schema = yup.object().shape({
    business_name: yup.string().required('Business Name is a required field'),
    business_location: yup.string().required('Business Location is a required field'),
    business_registration_number: yup.string().required('Business Registration Number is a required field'),
    business_type: yup.string().required('Business Type is a required field'),
    no_of_staff: yup.number().required('No of Staff is a required field'),
    email: yup.string().email().required('Email is a required field'),
    contact_number: yup.string().required('Contact Number is a required field'),
    business_address: yup.string().required('Business Address is a required field'),
    city: yup.string().required('City is a required field'),
    postCode: yup.number().required('Post Code is a required field'),
    state: yup.string().required('State is a required field'),

});

const Create = ({
    setShowEdit,
    currentBranch,
}) => {
    const [documents, setDocuments] = useState([]);
    const formik = useFormik({
        initialValues: {
            business_name: currentBranch?.business_name || "",
            business_location: currentBranch?.business_location || "",
            business_registration_number: currentBranch?.business_registration_number || "",
            business_type: currentBranch?.business_type || "",
            no_of_staff: currentBranch?.no_of_staff || "",
            email: currentBranch?.email || "",
            contact_number: currentBranch?.contact_number || "",
            business_address: currentBranch?.business_address || "",
            city: currentBranch?.city || "",
            postCode: currentBranch?.postCode || "",
            state: currentBranch?.state || "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            console.log(values);
        }
    });

    useEffect(() => {
        if (currentBranch?.user_id)
            getDocuments({ user_id: currentBranch?.user_id }, (response) => {
                setDocuments(response.data);
            });
    }, []);

    return (
        <div className=''>
            <button className="btn btn-primary" onClick={() => setShowEdit(false)}>Back</button>
            <div className='  d-flex flex-column justify-content-center align-items-center'>
                <h2>Branch Details</h2>
                <form className='container mt-3' onSubmit={formik.handleSubmit}>
                    <div className=' row col-7 mx-auto'>
                        <label htmlFor="business_name" className='col-4  d-flex justify-content-start align-items-center'>Business Name</label>
                        <div className='col-8'>
                            <input type="text" name="business_name" className={`form-control p-2  col-1${formik.errors.business_name && formik.touched.business_name && "error"}`} id="business_name" placeholder="Enter business name" onChange={formik.handleChange} value={formik.values.business_name} />
                            {formik.errors.business_name && formik.touched.business_name && (
                                <p className="text-danger">{formik.errors.business_name}</p>
                            )}
                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="business_location" className='col-4  d-flex justify-content-start align-items-center'>Business Location</label>
                        <div className='col-8'>
                            <input type="text" name="business_location" className={`form-control p-2  col-1${formik.errors.business_location && formik.touched.business_location && "error"}`} id="business_location" placeholder="Enter business location" onChange={formik.handleChange} value={formik.values.business_location} />
                            {formik.errors.business_location && formik.touched.business_location && (
                                <p className="text-danger">{formik.errors.business_location}</p>
                            )}
                        </div>
                    </div>

                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="business_registration_number" className='col-4  d-flex justify-content-start align-items-center'>Business Registration Number</label>
                        <div className='col-8'>
                            <input type="text" name="business_registration_number" className={`form-control p-2  col-1${formik.errors.business_registration_number && formik.touched.business_registration_number && "error"}`} id="business_registration_number" placeholder="Enter business registration number" onChange={formik.handleChange} value={formik.values.business_registration_number} />
                            {formik.errors.business_registration_number && formik.touched.business_registration_number && (
                                <p className="text-danger">{formik.errors.business_registration_number}</p>
                            )}
                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="business_type" className='col-4  d-flex justify-content-start align-items-center'>Business Type</label>
                        <div className='col-8'>
                            <input type="text" name="business_type" className={`form-control p-2  col-1${formik.errors.business_type && formik.touched.business_type && "error"}`} id="business_type" placeholder="Enter business type" onChange={formik.handleChange} value={formik.values.business_type} />
                            {formik.errors.business_type && formik.touched.business_type && (
                                <p className="text-danger">{formik.errors.business_type}</p>
                            )}

                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="no_of_staff" className='col-4  d-flex justify-content-start align-items-center'>No of Staff</label>
                        <div className='col-8'>
                            <input type="number" name="no_of_staff" className={`form-control p-2  col-1${formik.errors.no_of_staff && formik.touched.no_of_staff && "error"}`} id="no_of_staff" placeholder="Enter no of staff" onChange={formik.handleChange} value={formik.values.no_of_staff} />

                            {formik.errors.no_of_staff && formik.touched.no_of_staff && (
                                <p className="text-danger">{formik.errors.no_of_staff}</p>
                            )}
                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="email" className='col-4  d-flex justify-content-start align-items-center'>Email</label>
                        <div className='col-8'>
                            <input type="email" name="email" className={`form-control p-2  col-1${formik.errors.email && formik.touched.email && "error"}`} id="email" placeholder="Enter email" onChange={formik.handleChange} value={formik.values.email} />
                            {formik.errors.email && formik.touched.email && (
                                <p className="text-danger">{formik.errors.email}</p>
                            )}
                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="contact_number" className='col-4  d-flex justify-content-start align-items-center'>Contact Number</label>
                        <div className='col-8'>
                            <input type="text" name="contact_number" className={`form-control p-2  col-1${formik.errors.contact_number && formik.touched.contact_number && "error"}`} id="contact_number" placeholder="Enter contact number" onChange={formik.handleChange} value={formik.values.contact_number} />
                            {formik.errors.contact_number && formik.touched.contact_number && (
                                <p className="text-danger">{formik.errors.contact_number}</p>
                            )}
                        </div>
                    </div>
                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="business_address" className='col-4  d-flex justify-content-start align-items-center'>Business Address</label>
                        <div className='col-8'>
                            <input type="text" name="business_address" className={`form-control p-2  col-1${formik.errors.business_address && formik.touched.business_address && "error"}`} id="business_address" placeholder="Enter business address" onChange={formik.handleChange} value={formik.values.business_address} />
                            {formik.errors.business_address && formik.touched.business_address && (
                                <p className="text-danger">{formik.errors.business_address}</p>
                            )}
                        </div>
                    </div>

                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="city" className='col-4  d-flex justify-content-start align-items-center'></label>
                        <div className='col-8'>
                            <input type="text" name="city" className={`form-control p-2  col-1${formik.errors.city && formik.touched.city && "error"}`} id="city" placeholder="Enter city" onChange={formik.handleChange} value={formik.values.city} />
                            {formik.errors.city && formik.touched.city && (
                                <p className="text-danger">{formik.errors.city}</p>
                            )}
                        </div>

                    </div>

                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="postCode" className='col-4  d-flex justify-content-start align-items-center'></label>
                        <div className='col-8'>
                            <input type="number" name="postCode" className={`form-control p-2  col-1${formik.errors.postCode && formik.touched.postCode && "error"}`} id="postCode" placeholder="Enter post code" onChange={formik.handleChange} value={formik.values.postCode} />
                            {formik.errors.postCode && formik.touched.postCode && (
                                <p className="text-danger">{formik.errors.postCode}</p>
                            )}
                        </div>
                    </div>


                    <div className=' row col-7 mx-auto mt-3'>
                        <label htmlFor="state" className='col-4  d-flex justify-content-start align-items-center'></label>
                        <div className='col-8'>
                            <input type="text" name="state" className={`form-control p-2  col-1${formik.errors.state && formik.touched.state && "error"}`} id="state" placeholder="Enter state" onChange={formik.handleChange} value={formik.values.state} />
                            {formik.errors.state && formik.touched.state && (
                                <p className="text-danger">{formik.errors.state}</p>
                            )}
                        </div>
                    </div>
                    {
                        documents?.map((document) => (
                            <div className=' row col-7 mx-auto mt-3'>
                                <label htmlFor={document.title} className='col-4  d-flex justify-content-start align-items-center'>{document.title}</label>
                                <div className='col-8 d-flex gap-5'>
                                    <a href={"http://localhost:8000/storage/" + document.file_path} target="_blank" className='text-primary'>View</a>
                                    <a href={"http://localhost:8000/storage/" + document.file_path} download={true} className='text-primary'>Download</a>
                                </div>
                            </div>
                        ))

                    }




                    <div className='d-flex justify-content-end mt-5 gap-2  col-7 mx-auto'>
                        <button type="button" className="btn btn-primary">Approve</button>
                        <button type="button" className="btn btn-primary">Reject</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </div>

        </div>
    )
}

export default Create