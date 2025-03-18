import { updateRequestStatus, ViewRolesAction, ViewUserBillingAction } from '@/components/actions';
import { getDocuments } from '@/components/actions/DocumentActions';
import { useFormik } from 'formik';
import React, { useEffect, useState } from 'react'
import { GetState } from 'react-country-state-city';
import Select from "react-select";


import * as yup from 'yup';
const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};
const partnerOptions = [
    { value: "NSOS", label: "NSOS" },
    { value: "ASN", label: "ASN" },
]
const CustomerRequest = ({
    currentUser,
    setShowEdit,
    updateTable
}) => {
    const token = localStorage.getItem('auth_token');
    const [loading, setLoading] = useState(false);
    const [options, setOptions] = useState([
    ]);
    const [documents, setDocuments] = useState([]);
    const [billingDetails, setBillingDetails] = useState(null);
    const [stateOptions, setStateOptions] = useState([]);

    const formik = useFormik({
        initialValues: {
            role: currentUser?.role ? {
                value: options.find(opt => opt.label === currentUser?.role)?.value || 1,
                label: currentUser?.role || "Select a role"
            } : {
                value: 1,
                label: "Select a role"
            },
            partner_type: billingDetails?.partner_type ?? "",
        },
        enableReinitialize: false,
        validationSchema: yup.object({
            role: yup.object().required('Role is required'),
        }),
        onSubmit: (values) => {
            updateStatus("accepted", values.role.label)
        }
    });

    useEffect(() => {
        if (currentUser && token) {
            ViewUserBillingAction(currentUser?.id, (response, err) => {
                if (response) {
                    setBillingDetails(response?.data)

                }
            })
            getDocuments({ user_id: currentUser?.id }, (response) => {
                setDocuments(response.data);
            });

        }

    }, [currentUser, token])
    useEffect(() => {
        ViewRolesAction((response, err) => {
            if (response) {
                const roleOptions = response?.data
                    .filter((el) => el.name !== "super-admin")
                    .map(role => ({
                        value: role.id,
                        label: role.name,
                    }));
                setOptions(roleOptions);

                if (currentUser?.role && !formik.values.role.label) {
                    const currentRole = roleOptions.find(opt => opt.label === currentUser?.role);
                    if (currentRole) {
                        formik.setFieldValue('role', currentRole, false);
                    }
                }
            }
        });
    }, [currentUser, token]);


    async function updateStatus(status, role) {
        if (status === 'rejected')
            setLoading(true)
        updateRequestStatus(currentUser?.id, { is_approved: status, role }, async (response, err) => {
            if (response) {

                await updateTable();
                setShowEdit(false);
                setLoading(false)
                formik.setSubmitting(false);
            } else {
                setLoading(false)
                formik.setSubmitting(false);
            }
        })
    }

    useEffect(() => {

        GetState(parseInt(132)).then((result) => {
            let states = result.map((item) => {
                return {
                    value: item.name,
                    label: item.name
                }
            })
            setStateOptions(states);
        });
    }, []);

    return <div className='px-5'>
        <button onClick={() => setShowEdit(false)} className='btn btn-primary'>Back</button>
        <h2 className='mt-3'>Customers - Request - Update Status</h2>
        <div className='mt-3 d-flex flex-column  flex-wrap'>
            <h5>Personal Details</h5>
            <form className='d-flex gap-4 flex-wrap align-items-center justify-content-start'>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Customer's Name</label>
                    <input type="text" className='form-control p-2 ' value={currentUser?.name} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Customer's Email</label>
                    <input type="text" className='form-control p-2 ' value={currentUser?.email} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Customer's phone number</label>
                    <input type="text" className='form-control p-2 ' value={currentUser?.mobile_number} />
                </div>
            </form>
        </div>
        <div className='mt-3'>
            <h5>Business Details</h5>
            <form className='d-flex gap-4 flex-wrap'>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Business Name</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.business_name} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Customer's phone number</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.contact_number} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Business Registration Number</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.business_registration_number} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Email</label>
                    <div className="input-group mb-3">
                        <span className={`input-group-text bg-white }`} htmlFor="email" id="email">
                            <svg width="22px" height="22px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#667085"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#667085" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#667085" strokeWidth="2" strokeLinecap="round"></rect> </g></svg>
                        </span>
                        <input type="email"
                            name="email"
                            id="email"
                            placeholder="email@email.com"
                            className={`form-control email -left-none}`}
                            value={billingDetails?.email}
                        />
                    </div>
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>SSM Number</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.ssm} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Business Location</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.business_location} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Type of Business</label>
                    <input type="text" className='form-control p-2 ' value={billingDetails?.business_type} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>State</label>
                    <input placeholder='State' type="text" className='form-control p-2 ' value={stateOptions?.find(item => item.value === billingDetails?.state)?.label || 'N/A'} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>City</label>
                    <input placeholder='City' type="text" className='form-control p-2 ' value={billingDetails?.city} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Post Code</label>
                    <input placeholder='Post Code' type="text" className='form-control p-2 ' value={billingDetails?.post_code} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>No of staff</label>
                    <input placeholder='City' type="text" className='form-control p-2 ' value={billingDetails?.number_of_staff} />
                </div>
                <div className='d-flex flex-column flex-wrap  col-4'>
                    <label>Store ID</label>
                    <input placeholder='Store ID' type="text" className='form-control p-2 ' value={billingDetails?.store_id} />
                </div>
                {/* //partner type */}
                {/* <div className='d-flex flex-column flex-wrap  col-4'>
                    <label htmlFor="partner_type" className='col-4  d-flex justify-content-start align-items-center'>Partner Type</label>
                    <div className=''>
                        <Select
                            type="text"
                            styles={customStyles}
                            name="partner_type"
                            className={`${formik.errors.partner_type&&formik.touched.partner_type&&"error"}`}
                            id="partner_type"
                            placeholder="select partner type"
                            value={
                                partnerOptions.find(partnerOptions => partnerOptions?.value===formik.values?.partner_type)
                            }
                            onChange={(e) => {
                                console.log(e)
                                formik.setFieldValue('partner_type',e?.value)
                            }}
                            options={partnerOptions}
                        />
                        {formik.errors.partner_type&&formik.touched.partner_type&&(
                            <span className=" text-danger">{formik.errors.partner_type}</span>
                        )}
                    </div>
                </div> */}

            </form>
            <div className="mt-4 d-flex  flex-column ">
                <h5 className=''>Documents</h5>
                {
                    documents.map((document) => (
                        <div className='d-flex mt-3 col-10'>
                            <label htmlFor={document.title} className='col-5  d-flex justify-content-start align-items-center'>{document.title}</label>
                            <div className='d-flex gap-5'>
                                <a href={"http://localhost:8000/storage/" + document.file_path} target="_blank" className='text-primary'>View</a>
                                <a href={"http://localhost:8000/storage/" + document.file_path} download={true} className='text-primary'>Download</a>
                                <a href={"http://localhost:8000/storage/" + document.file_path} download={true} className='text-primary'>Action</a>
                            </div>
                        </div>
                    ))

                }
            </div>

            <div className="mt-5 d-flex  flex-column ">
                <h5 className=''>Agreement</h5>
                <div className="mt-3 col-sm-12 col-md-12 col-lg-7">
                    <div className=" d-flex justify-content-between flex-wrap ">
                        <span>Terms & Conditions</span>
                        <div className="d-flex gap-5 flex-wrap">
                            <a href="#" className="text-danger">View</a>
                            <a href="#" className="text-danger">Download</a>
                            <a href="#" className="text-danger">Action</a>
                        </div>
                    </div>
                    <div className="mt-3  d-flex justify-content-between flex-wrap">
                        <span>Privacy Policy</span>
                        <div className="d-flex gap-5 flex-wrap">
                            <a href="#" className="text-danger">View</a>
                            <a href="#" className="text-danger">Download</a>
                            <a href="#" className="text-danger">Action</a>
                        </div>
                    </div>
                    <div className="mt-3  d-flex justify-content-between flex-wrap">
                        <span>Personal Data Protection</span>
                        <div className="d-flex gap-5 flex-wrap">
                            <a href="#" className="text-danger">View</a>
                            <a href="#" className="text-danger">Download</a>
                            <a href="#" className="text-danger">Action</a>
                        </div>
                    </div>

                </div>


            </div>
            {/* role dropdown */}

            <form onSubmit={formik.handleSubmit}>
                <div className='mt-5 d-flex flex-column justify-content-center align-items-start  '>
                    <label htmlFor="role ">Role</label>
                    <div className="col-sm-3 mt-2">
                        <Select
                            type="text"
                            styles={customStyles}
                            name="role"
                            className={`form-control-  p-2-  ${formik.errors.role && formik.touched.role && "error"}`}
                            id="role"
                            placeholder="select Role"
                            value={
                                formik.values.role
                            }
                            onChange={(e) => {
                                formik.setFieldValue('role', e)
                            }}
                            options={options}
                        />
                        {formik.errors.role && formik.touched.role && (
                            <span className=" text-danger">{formik.errors.role}</span>
                        )}
                    </div>
                </div>
                <div className='mt-3 d-flex gap-3   align-items-center justify-content-end'>
                    {currentUser && currentUser?.is_approved == "pending" && <>
                        <button disabled={loading} type="button" className='btn btn-primary' onClick={() => updateStatus("rejected")}>
                            <span>{loading ? 'loading...' : 'Reject'}</span>
                        </button>
                        <button disabled={formik.isSubmitting} type='submit' className='btn btn-primary' >
                            <span>{formik.isSubmitting ? 'loading...' : 'Approve'}</span>
                        </button></>}
                    {currentUser && currentUser?.is_approved !== "pending" && <button disabled={formik.isSubmitting} type='submit' className='btn btn-primary' >
                        <span>{formik.isSubmitting ? 'loading...' : 'Update'}</span>
                    </button>}
                </div>

            </form>

        </div>

    </div>
}

export default CustomerRequest