import { useFormik } from "formik";
import * as     yup from "yup";
import { AddUserBillingAction,getBillingAction } from "../actions";
import { useEffect,useState } from "react";
import Documents from "./Documents";
import Select from "react-select";
import { partnerTypeOptions } from "../constants/AppConstant";
import { useSelector } from "react-redux";
import { GetState } from "react-country-state-city";

const schema=yup.object().shape({
    business_name: yup.string().required("Business Name is required"),
    business_location: yup.string().required("Business Location is required"),
    email: yup.string().email().required("Email is required"),
    contact_number: yup.string().required("Contact Number is required"),
    // business_registration_number: yup.string().required("Business Registration Number is required"),
    business_address: yup.string().required("Business Address is required"),
    city: yup.string().required("City is required"),
    state: yup.string().required("State is required"),
    post_code: yup.number().required("Post Code is required"),
    business_type: yup.string().required("Business Type is required"),
    number_of_staff: yup.number().required("Number of Staff is required"),
    // branch_sku: yup.string().required("Branch SKU is required"),
    partner_type: yup.string().required("Partner Type is required"),
    store_id: yup.string().required("Store ID is required"),
    ninja_branch_id: yup.string().required("Ninja Branch ID is required"),
});
const customStyles={
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};



function BusinessDetails({
    setStepState
}) {

    const [showDocs,setShowDocs]=useState(false);
    const token=localStorage.getItem('auth_token');
    const user=useSelector(state => state.data.user);
    const [stateOptions,setStateOptions]=useState([]);

    const formik=useFormik({
        initialValues: {
            business_name: "",
            business_registration_number: "",
            business_type: "",
            business_location: "",
            business_address: "",
            email: "",
            contact_number: "",
            city: "",
            state: "",
            post_code: "",
            number_of_staff: "",
            branch_sku: "",
            partner_type: "",
            store_id: "",
            is_homeless: 0,
            ninja_branch_id: ""
        },
        validationSchema: schema,
        onSubmit: (values) => {

            AddUserBillingAction(values,(response,err) => {
                if (response) {
                    // setStepState(5);
                    setShowDocs(true);
                    formik.setSubmitting(false);
                } else {
                    formik.setSubmitting(false);
                    console.log(err);
                }
            });
        }
    });

    useEffect(() => {
        if (token) {
            getBillingAction((response) => {
                if (response?.data?.id) {
                    setShowDocs(true)
                }
            });
        }
    },[token])
    useEffect(() => {

        GetState(parseInt(132)).then((result) => {
            let states=result.map((item) => {
                return {
                    value: item.name,
                    label: item.name
                }
            })
            setStateOptions(states);
        });
    },[]);

    return (
        <>
            {!showDocs&&<div className="mt-3 mb-3 d-flex flex-column align-items-center justify-content-center">
                <h1>Business Details</h1>
                <form onSubmit={formik.handleSubmit} className=" container-sm  d-flex  flex-wrap  justify-content-between">
                    <div className="">
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="business_name">Business Name</label>
                            <div>
                                <input
                                    className={`border rounded p-2   ${formik.errors.business_name&&formik.touched.business_name&&"error"}`}
                                    type="text"
                                    name="business_name"
                                    id="business_name"
                                    style={{ width: "303px" }}
                                    value={formik.values.business_name}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.business_name&&formik.touched.business_name&&(
                                    <p className=" text-danger">{formik.errors.business_name}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="business_location">Business Location</label>
                            <div  >
                                <input
                                    className={`border rounded p-2  ${formik.errors.business_location&&formik.touched.business_location&&"error"}`}
                                    style={{ width: "303px" }}
                                    type="text"
                                    name="business_location"
                                    id="business_location"

                                    value={formik.values.business_location}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.business_location&&formik.touched.business_location&&(
                                    <p className=" text-danger">{formik.errors.business_location}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="store_id">Store ID</label>
                            <div>
                                <input
                                    className={`border rounded p-2 ${formik.errors.store_id&&formik.touched.store_id&&"error"}`}
                                    type="text"
                                    name="store_id"
                                    id="store_id"
                                    style={{ width: "303px" }}
                                    value={formik.values.store_id}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.store_id&&formik.touched.store_id&&(
                                    <p className="text-danger">{formik.errors.store_id}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap " style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} className="width-100 " htmlFor=" business_registration_number">Business Registration Number</label>
                            <div  >
                                <input
                                    className={`border rounded p-2 ${formik.errors.business_registration_number&&formik.touched.business_registration_number&&"error"}`}
                                    type="text"
                                    style={{ width: "303px" }}
                                    name="business_registration_number"
                                    id="business_registration_number"
                                    value={formik.values.business_registration_number}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.business_registration_number&&formik.touched.business_registration_number&&(
                                    <p className=" text-danger">{formik.errors.business_registration_number}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="business_type">Type of Business </label>
                            <div  >
                                <input
                                    className={`border rounded p-2  ${formik.errors.business_type&&formik.touched.business_type&&"error"}`}
                                    type="text"
                                    name="business_type"
                                    id="business_type"
                                    style={{ width: "303px" }}
                                    value={formik.values.business_type}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.business_type&&formik.touched.business_type&&(
                                    <p className=" text-danger">{formik.errors.business_type}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="number_of_staff">No. of Staff</label>
                            <div  >
                                <input
                                    className={`border rounded p-2 ${formik.errors.number_of_staff&&formik.touched.number_of_staff&&"error"}`}
                                    type="text"
                                    name="number_of_staff"
                                    id="number_of_staff"
                                    style={{ width: "303px" }}
                                    value={formik.values.number_of_staff}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.number_of_staff&&formik.touched.number_of_staff&&(
                                    <p className=" text-danger">{formik.errors.number_of_staff}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="branch_sku">Branch SKU</label>
                            <div  >
                                <input
                                    className={`border rounded p-2 ${formik.errors.branch_sku&&formik.touched.branch_sku&&"error"}`}
                                    type="text"
                                    name="branch_sku"
                                    id="branch_sku"
                                    style={{ width: "303px" }}
                                    value={formik.values.branch_sku}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.branch_sku&&formik.touched.branch_sku&&(
                                    <p className=" text-danger">{formik.errors.branch_sku}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="ninja_branch_id">Ninja Branch ID</label>
                            <div  >
                                <input
                                    className={`border rounded p-2 ${formik.errors.ninja_branch_id&&formik.touched.ninja_branch_id&&"error"}`}
                                    type="text"
                                    name="ninja_branch_id"
                                    id="ninja_branch_id"
                                    style={{ width: "303px" }}
                                    value={formik.values.ninja_branch_id}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.ninja_branch_id&&formik.touched.ninja_branch_id&&(
                                    <p className=" text-danger">{formik.errors.ninja_branch_id}</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="email" >Email</label>
                            <div>
                                <input
                                    className={`border rounded p-2   ${formik.errors.email&&formik.touched.email&&"error"}`}
                                    type="email"
                                    name="email"
                                    id="email"
                                    style={{ width: "303px" }}
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.email&&formik.touched.email&&(
                                    <p className=" text-danger">{formik.errors.email}</p>
                                )}
                            </div>
                        </div>


                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="">Contact Number</label>
                            <div  >
                                <input
                                    className={`border rounded p-2  ${formik.errors.contact_number&&formik.touched.contact_number&&"error"}`}
                                    type="text"
                                    style={{ width: "303px" }}
                                    name="contact_number"
                                    id="contact_number"
                                    value={formik.values.contact_number}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.contact_number&&formik.touched.contact_number&&(
                                    <p className=" text-danger">{formik.errors.contact_number}</p>
                                )}
                            </div>
                        </div>



                        <div className='mt-4 d-flex justify-content-between align-items-center flex-wrap' style={{ width: "450px" }}>
                            <label htmlFor="partner_type" style={{ width: "137px" }} >Partner Type</label>
                            <div className=" mt-2  " style={{ width: "313px" }}>
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="partner_type"
                                    className={` ms-1 p-1  ${formik.errors.partner_type&&formik.touched.partner_type&&"error"}`}
                                    id="partner_type"
                                    placeholder="select partner type"
                                    value={partnerTypeOptions.find(option => option.value===formik.values.partner_type)}
                                    onChange={(e) => {
                                        formik.setFieldValue('partner_type',e.value)
                                    }}
                                    options={partnerTypeOptions}
                                />
                                {formik.errors.partner_type&&formik.touched.partner_type&&(
                                    <span className=" text-danger">{formik.errors.partner_type}</span>
                                )}
                            </div>
                        </div>
                        {formik.values?.partner_type==="2"&&<div className='mt-4 d-flex gap-2 align-items-center flex-wrap' style={{ width: "450px" }}>
                            <label htmlFor='is_homeless' style={{ width: "137px" }} >Is Homeless</label>
                            <div className="" >
                                <div className=' form-check form-switch  '>
                                    <input
                                        className="form-check-input "
                                        type="checkbox"
                                        name="is_homeless"
                                        id="is_homeless"
                                        onChange={(e) => {
                                            formik.setFieldValue('is_homeless',e.target.checked? 1:0)
                                        }}
                                        value={formik.values.is_homeless}
                                        checked={formik.values.is_homeless}
                                    />


                                    {formik.errors.is_homeless&&formik.touched.is_homeless&&(
                                        <span className=" text-danger">{formik.errors
                                            .is_homeless}</span>
                                    )}
                                </div>
                            </div>

                        </div >}

                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="business_address">Business Address</label>
                            <div  >
                                <input
                                    className={`border rounded p-2  ${formik.errors.business_address&&formik.touched.business_address&&"error"}`}
                                    type="text"
                                    name="business_address"
                                    id="business_address"
                                    style={{ width: "303px" }}
                                    value={formik.values.business_address}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.business_address&&formik.touched.business_address&&(
                                    <p className=" text-danger">{formik.errors.business_address}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="city"></label>
                            <div  >
                                <input
                                    className={`border rounded p-2   ${formik.errors.city&&formik.touched.city&&"error"}`}
                                    type="text"
                                    name="city"
                                    id="city"
                                    style={{ width: "303px" }}
                                    placeholder="City"
                                    value={formik.values.city}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.city&&formik.touched.city&&(
                                    <p className=" text-danger">{formik.errors.city}</p>
                                )}
                            </div>
                        </div>


                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="post_code"></label>
                            <div  >
                                <input
                                    className={`border rounded p-2  ${formik.errors.post_code&&formik.touched.post_code&&"error"}`}
                                    type="text"
                                    name="post_code"
                                    id="post_code"
                                    style={{ width: "303px" }}
                                    placeholder="Post Code"
                                    value={formik.values.post_code}
                                    onChange={formik.handleChange}
                                />
                                {formik.errors.post_code&&formik.touched.post_code&&(
                                    <p className=" text-danger">{formik.errors.post_code}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                            <label style={{ width: "137px" }} htmlFor="state"></label>
                            <div className=" mt-2  " style={{ width: "313px" }}>
                                <Select
                                    type="text"
                                    styles={customStyles}
                                    name="state"
                                    className={` ms-1 p-1  ${formik.errors.state&&formik.touched.state&&"error"}`}
                                    id="state"
                                    placeholder="select state"
                                    value={stateOptions.find(option => option.value===formik.values.state)}
                                    onChange={(e) => {
                                        formik.setFieldValue('state',e.value)
                                    }}
                                    options={stateOptions}
                                />

                                {formik.errors.state&&formik.touched.state&&(
                                    <p className=" text-danger">{formik.errors.state}</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="w-100 d-flex justify-content-end mt-3">
                        <button disabled={formik.isSubmitting} type="submit" className="btn btn-danger p-2 px-5" >
                            <span>{formik.isSubmitting? 'loading...':'Next'}</span>
                        </button>
                    </div>
                </form>

            </div>}
            {showDocs&&<Documents setStepState={setStepState} />}
        </>
    );
}
export default BusinessDetails;