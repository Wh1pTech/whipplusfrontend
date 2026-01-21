import React, { useEffect, useRef, useState } from 'react'
import { useFormik } from 'formik';
import * as yup from 'yup';
import { getDocuments } from '@/components/actions/DocumentActions';
import { AddBillingAction, updateBranchStatus } from '@/components/actions';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { CountryOptions, NewBranchPermission, partnerTypeOptions } from '@/components/constants/AppConstant';
import { useReactToPrint } from 'react-to-print';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { GetState } from 'react-country-state-city';
import Switch from "react-switch";

const schema = yup.object().shape({
    business_name: yup.string().required('Business Name is a required field'),
    business_location: yup.string().required('Business Location is a required field'),
    // business_registration_number: yup.string().required('Business Registration Number is a required field'),
    business_type: yup.string().required('Business Type is a required field'),
    number_of_staff: yup.number().min(1, 'must be greater than 0').required('No of Staff is a required field'),
    email: yup.string().email().required('Email is a required field'),
    contact_number: yup.string().required('Contact Number is a required field'),
    business_address: yup.string().required('Business Address is a required field'),
    city: yup.string().required('City is a required field'),
    post_code: yup.string().required('Post Code is a required field'),
    state: yup.string().required('State is a required field'),
    country: yup.string().required('Country is a required field'),
    // branch_sku: yup.string().required('Branch SKU is a required field'),
    partner_type: yup.string().required('Partner Type is a required field'),
    store_id: yup.string().required('Store ID is a required field'),
    user_name: yup.string().required('User Name is a required field'),
    ninja_branch_id: yup.string().required('Ninja Branch ID is a required field'),
    is_cold_chain: yup.boolean().required('Cold Chain is a required field'),
    number_of_pc: yup.number().min(1, 'must be at least 1').max(10, 'must be at most 10'),
});
const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};



const Create = ({
    setShowEdit,
    currentBranch,
    updateTable
}) => {
    const [documents, setDocuments] = useState([]);
    const user = useSelector(state => state.data.user);
    const token = localStorage.getItem('auth_token');
    const contentPrintRef = useRef(null);
    const [stateOptions, setStateOptions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setLoading(true);
        GetState(parseInt(132)).then((result) => {
            let states = result.map((item) => {
                return {
                    value: item.name,
                    label: item.name
                }
            })
            setStateOptions(states);
            setLoading(false);
        });
    }, []);

    const formik = useFormik({
        initialValues: {
            business_name: currentBranch?.business_name || "",
            business_location: currentBranch?.business_location || "",
            business_registration_number: currentBranch?.business_registration_number || "",
            business_type: currentBranch?.business_type || "",
            number_of_staff: currentBranch?.number_of_staff || "",
            email: currentBranch?.email || "",
            contact_number: currentBranch?.contact_number || "",
            business_address: currentBranch?.business_address || "",
            city: currentBranch?.city || "",
            is_homeless: currentBranch?.is_homeless || 0,
            post_code: currentBranch?.post_code || "",
            state: stateOptions.find(item => item.value === currentBranch?.state)?.value || currentBranch?.state || "",
            country: CountryOptions.find(item => item.value === currentBranch?.country)?.value || currentBranch?.country || "",
            branch_sku: currentBranch?.branch_sku || "",
            partner_type: currentBranch?.partner_type || "",
            store_id: currentBranch?.store_id || "",
            user_name: currentBranch?.user?.user_name || "",
            ninja_branch_id: currentBranch?.ninja_branch_id,
            is_cold_chain: currentBranch?.is_cold_chain || 0,
            number_of_pc: currentBranch?.user?.number_of_pc || 1,
            permissions: NewBranchPermission || [], // default to array
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values) => {
            setLoading(true);
            if (values?.is_cold_chain) {
                values.is_cold_chain = 1;
            } else {
                values.is_cold_chain = 0;
            }
            if (currentBranch?.id) {
                AddBillingAction({ ...values, id: currentBranch?.id }, async (response, err) => {
                    if (response) {
                        formik.setSubmitting(false);
                        await updateTable();
                        setShowEdit(false);
                        setLoading(false);
                    } else {
                        formik.setSubmitting(false);
                        setLoading(false);
                        console.log(err.response.data.message);
                        if (err.response.data.errors) {
                            Object.keys(err.response.data.errors).forEach(key => {
                                formik.setFieldError(key, err.response.data.errors[key]);
                            });
                        }
                    }
                })
            }
            else {
                AddBillingAction(values, async (response, err) => {
                    if (response) {
                        setLoading(false);
                        formik.setSubmitting(false);
                        await updateTable();
                        setShowEdit(false);

                    } else {
                        formik.setSubmitting(false);
                        setLoading(false);
                        console.log(err);
                        if (err.response.data.errors) {
                            Object.keys(err.response.data.errors).forEach(key => {
                                formik.setFieldError(key, err.response.data.errors[key]);
                            });
                        }
                    }
                })
            }

        }
    });

    useEffect(() => {
        if (formik.values.country) {
            let option = CountryOptions.find(item => item.value === formik.values.country);
            if (option) {
                setLoading(true);
            }
            if (option) {
            GetState(parseInt(option.id)).then((result) => {
                setLoading(false);
                let states = result.map((item) => {
                    return {
                        value: item.name,
                        label: item.name
                    }
                    })
                    setStateOptions(states);
                });
            }
        }
    }, [formik.values.country]);
    const printContent = useReactToPrint({
        contentRef: contentPrintRef,
        documentTitle: 'Customer Details',
        onAfterPrint: () => {
            console.log('Printed');
        }
    });

    const toTitleCase = (str) =>
        str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

    const handleDownloadPDF = async () => {
        const content = contentPrintRef.current;
        const canvas = await html2canvas(content, { scale: 2 });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save("Branch_Details.pdf");
    };


    const handleBranchStatus = (status) => {
        formik.setSubmitting(true);
        updateBranchStatus(currentBranch?.id, { is_approved: status }, async (response, err) => {
            if (response) {
                formik.setSubmitting(false);
                await updateTable();
                setShowEdit(false);
            } else {
                formik.setSubmitting(false);
                console.log(err);
            }
        })
    }

    useEffect(() => {
        if (currentBranch?.user_id && token) {
            setLoading(true);
            getDocuments({ user_id: currentBranch?.user_id }, (response) => {
                setDocuments(response.data);
                setLoading(false);
            });
        }
    }, [token]);
    return (
        <div className=''>
            <button className="btn btn-primary" onClick={() => setShowEdit(false)}>Back</button>
            <div className='  d-flex flex-column justify-content-center align-items-center' >
                <h2>Branch Details</h2>
                <form className='container ' onSubmit={formik.handleSubmit}>
                    <div className='mt-4' ref={contentPrintRef}>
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
                            <label htmlFor="user_name" className='col-4  d-flex justify-content-start align-items-center'>User Name</label>
                            <div className='col-8'>
                                <input type="text" name="user_name" className={`form-control p-2  col-1${formik.errors.user_name && formik.touched.user_name && "error"}`} id="user_name" placeholder="Enter User name" onChange={formik.handleChange} value={formik.values.user_name} />
                                {formik.errors.user_name && formik.touched.user_name && (
                                    <p className="text-danger">{formik.errors.user_name}</p>
                                )}
                                {console.log(formik.errors, '*********formik error')}
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="ninja_branch_id" className='col-4  d-flex justify-content-start align-items-center'>Ninja Branch ID</label>
                            <div className='col-8'>
                                <input type="text" name="ninja_branch_id" className={`form-control p-2  col-1${formik.errors.ninja_branch_id && formik.touched.ninja_branch_id && "error"}`} id="ninja_branch_id" placeholder="Enter  Ninja Branch Id" onChange={formik.handleChange} value={formik.values.ninja_branch_id} />
                                {formik.errors.ninja_branch_id && formik.touched.ninja_branch_id && (
                                    <p className="text-danger">{formik.errors.ninja_branch_id}</p>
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
                            <label htmlFor="number_of_staff" className='col-4  d-flex justify-content-start align-items-center'>No of Staff</label>
                            <div className='col-8'>
                                <input type="number" 
                                 onWheel={(e) => e.preventDefault()} // scroll disable
                                 name="number_of_staff" className={`form-control p-2  col-1${formik.errors.number_of_staff && formik.touched.number_of_staff && "error"}`} id="number_of_staff" placeholder="Enter no of staff" onChange={formik.handleChange} value={formik.values.number_of_staff} />

                                {formik.errors.number_of_staff && formik.touched.number_of_staff && (
                                    <p className="text-danger">{formik.errors.number_of_staff}</p>
                                )}
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="number_of_pc" className='col-4  d-flex justify-content-start align-items-center'>Number of PCs</label>
                            <div className='col-8'>
                                <input 
                                    type="number" 
                                    onWheel={(e) => e.preventDefault()} // scroll disable
                                    name="number_of_pc" 
                                    className={`form-control p-2  col-1${formik.errors.number_of_pc && formik.touched.number_of_pc && "error"}`} 
                                    id="number_of_pc" 
                                    placeholder="Enter max allowed devices (1-10)" 
                                    onChange={formik.handleChange} 
                                    value={formik.values.number_of_pc} 
                                    min="1"
                                    max="10"
                                />
                                {formik.errors.number_of_pc && formik.touched.number_of_pc && (
                                    <p className="text-danger">{formik.errors.number_of_pc}</p>
                                )}
                                <small className="text-muted">Maximum number of devices allowed for attendance</small>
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
                            <label htmlFor="post_code" className='col-4  d-flex justify-content-start align-items-center'></label>
                            <div className='col-8'>
                                <input type="text" name="post_code" className={`form-control p-2  col-1${formik.errors.post_code && formik.touched.post_code && "error"}`} id="post_code" placeholder="Enter post code" onChange={formik.handleChange} value={formik.values.post_code} />
                                {formik.errors.post_code && formik.touched.post_code && (
                                    <p className="text-danger">{formik.errors.post_code}</p>
                                )}
                            </div>
                        </div>

                        <div className="row col-7 mx-auto mt-3" >
                            <label htmlFor="state" className='col-4  d-flex justify-content-start align-items-center'></label>
                            <div className="col-8 " >
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="state"
                                    className={`${formik.errors.state && formik.touched.state && "error"}`}
                                    id="state"
                                    placeholder="select state"
                                    value={stateOptions.find(option => option.value === formik.values.state)}
                                    onChange={(e) => {
                                        formik.setFieldValue('state', e.value)
                                    }}
                                    options={stateOptions}
                                />

                                {formik.errors.state && formik.touched.state && (
                                    <p className=" text-danger">{formik.errors.state}</p>
                                )}
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="country" className='col-4  d-flex justify-content-start align-items-center'>Country</label>
                            <div className='col-8'>
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="country"
                                    className={`${formik.errors.country && formik.touched.country && "error"}`}
                                    id="country"
                                    placeholder="select country"
                                    value={CountryOptions.find(option => option.value === formik.values.country)}
                                    onChange={(e) => {
                                        formik.setFieldValue('country', e.value)
                                    }}
                                    options={CountryOptions}
                                />
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="store_id" className='col-4 d-flex justify-content-start align-items-center'>Store ID</label>
                            <div className='col-8'>
                                <input
                                    type="text"
                                    name="store_id"
                                    className={`form-control p-2 col-1${formik.errors.store_id && formik.touched.store_id && "error"}`}
                                    id="store_id"
                                    placeholder="Enter store ID"
                                    onChange={formik.handleChange}
                                    value={formik.values.store_id}
                                />
                                {formik.errors.store_id && formik.touched.store_id && (
                                    <p className="text-danger">{formik.errors.store_id}</p>
                                )}
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="partner_type" className='col-4  d-flex justify-content-start align-items-center'>Partner Type</label>
                            <div className='col-8 px-1'>
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="partner_type"
                                    className={`  p-2  ${formik.errors.partner_type && formik.touched.partner_type && "error"}`}
                                    id="partner_type"
                                    placeholder="select partner type"
                                    value={
                                        partnerTypeOptions.find(option => option?.value === formik.values?.partner_type)
                                    }
                                    onChange={(e) => {
                                        formik.setFieldValue('partner_type', e?.value)
                                    }}
                                    options={partnerTypeOptions}
                                />
                                {formik.errors.partner_type && formik.touched.partner_type && (
                                    <span className=" text-danger">{formik.errors.partner_type}</span>
                                )}
                            </div>
                        </div>
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="is_cold_chain" className='col-4  d-flex justify-content-start align-items-center'>Is Cold Chain?</label>
                            <div className='col-8 px-1'>
                                <Switch
                                    checked={formik.values.is_cold_chain}
                                    onChange={(checked) => {
                                        formik.setFieldValue('is_cold_chain', checked);
                                    }}
                                    name="is_cold_chain"
                                    onColor="#86d3ff"
                                    offColor="#ccc"
                                    uncheckedIcon={false}
                                    checkedIcon={false}
                                />
                                {formik.errors.is_cold_chain && formik.touched.is_cold_chain && (
                                    <span className="text-danger">{formik.errors.is_cold_chain}</span>
                                )}
                            </div>
                        </div>
                        {formik.values?.partner_type === "2" && <div className='row col-7 mx-auto mt-3 '>
                            <label htmlFor='is_homeless' className='col-4 d-flex justify-content-start align-items-center'>Is Homeless</label>
                            <div className='col-8'>
                                <div className=' form-check form-switch  '>
                                    <input
                                        className="form-check-input "
                                        type="checkbox"
                                        name="is_homeless"
                                        id="is_homeless"
                                        onChange={(e) => {
                                            formik.setFieldValue('is_homeless', e.target.checked ? 1 : 0)
                                        }}
                                        value={formik.values.is_homeless}
                                        checked={formik.values.is_homeless}
                                    />


                                    {formik.errors.is_homeless && formik.touched.is_homeless && (
                                        <span className=" text-danger">{formik.errors
                                            .is_homeless}</span>
                                    )}
                                </div>
                            </div>

                        </div >}
                        <div className=' row col-7 mx-auto mt-3'>
                            <label htmlFor="branch_sku" className='col-4  d-flex justify-content-start align-items-center'>Branch SKU</label>
                            <div className='col-8'>
                                <input type="text" name="branch_sku" className={`form-control p-2  col-1${formik.errors.branch_sku && formik.touched.branch_sku && "error"}`} id="branch_sku" placeholder="Enter branch sku" onChange={formik.handleChange} value={formik.values.branch_sku} />
                                {formik.errors.branch_sku && formik.touched.branch_sku && (
                                    <p className="text-danger">{formik.errors.branch_sku}</p>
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
                    </div>
                    <div className='d-flex justify-content-end mt-5 gap-2  col-7 mx-auto'>
                        {formik?.isSubmitting ? <span className="m-auto spinner-border spinner-border-sm fs-20" role="status" aria-hidden="true"></span> : <div>
                            {/* {user.role===ROLE.SUPERADMIN&&<div>{currentBranch?.id&&
                            <button onClick={() => handleBranchStatus("accepted")} disabled={formik.isSubmitting} type="button" className="btn btn-primary">
                                Accept
                            </button>}
                            {currentBranch?.id&&<button onClick={() => handleBranchStatus("rejected")} disabled={formik.isSubmitting} type="button" className="btn btn-primary">
                                Reject
                            </button>}</div>} */}
                            {currentBranch?.id && <> <button type='button' className='btn btn-danger me-2' onClick={() => printContent()}>
                                <i className="bi bi-printer mx-1"></i>Print
                            </button>
                                <button type='button' className='btn btn-danger me-2' onClick={handleDownloadPDF}>
                                    <i className="bi bi-download mx-1"></i>Download
                                </button>
                            </>}
                            <button disabled={loading || formik.isSubmitting} type="submit" className="btn btn-primary">
                                {loading || formik.isSubmitting ? "Loading..." : currentBranch?.id ? "Update" : "Submit"}
                            </button></div>
                        }
                    </div>
                </form>
            </div>

        </div>
    )
}

export default Create