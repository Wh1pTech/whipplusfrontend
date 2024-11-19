import { useFormik } from "formik";
import * as     yup from "yup";
import { AddBillingAction,ViewBillingAction } from "../actions";
import { useEffect,useState } from "react";
import Documents from "./Documents";

const schema=yup.object().shape({
    business_name: yup.string().required("Business Name is required"),
    businessLocation: yup.string().required("Business Location is required"),
    email: yup.string().email().required("Email is required"),
    contact_number: yup.string().required("Contact Number is required"),
    businessRegistrationNumber: yup.string().required("Business Registration Number is required"),
    business_address: yup.string().required("Business Address is required"),
    ssmDocument: yup.string().required("SSM Document is required"),
    city: yup.string().required("City is required"),
    state: yup.string().required("State is required"),
    postCode: yup.number().required("Post Code is required"),
    business_type: yup.string().required("Business Type is required"),
    no_of_staff: yup.number().required("Number of Staff is required"),
});



function BusinessDetails({
    setStepState
}) {

    const [showDocs,setShowDocs]=useState(false);

    const formik=useFormik({
        initialValues: {
            "business_name": "",
            "business_registration_number": "",
            "business_type": "",
            "business_address": "",
            "email": "",
            "contact_number": "",
            ssmDocument: "",
            city: "",
            state: "",
            postCode: "",
            business_type: "",
            no_of_staff: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            console.log(values);
            AddBillingAction(values,(response,err) => {
                if (response) {
                    // setStepState(5);
                    setShowDocs(true);
                }
            });
        }
    });

    useEffect(() => {
        ViewBillingAction((response) => {
            if (response?.data?.id) {
                setShowDocs(true)

            }

        });
    },[])

    return (
        <>
            {!showDocs&&<div className="mt-3 mb-3 d-flex flex-column align-items-center justify-content-center">
                <h1>Business Details</h1>
                <form onSubmit={formik.handleSubmit} className=" container-sm  d-flex  flex-wrap  justify-content-between">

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
                        <label style={{ width: "137px" }} htmlFor="businessLocation">Business Location</label>
                        <div  >
                            <input
                                className={`border rounded p-2  ${formik.errors.businessLocation&&formik.touched.businessLocation&&"error"}`}
                                style={{ width: "303px" }}
                                type="text"
                                name="businessLocation"
                                id="businessLocation"

                                value={formik.values.businessLocation}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.businessLocation&&formik.touched.businessLocation&&(
                                <p className=" text-danger">{formik.errors.businessLocation}</p>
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
                    <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap " style={{ width: "450px" }} >
                        <label style={{ width: "137px" }} className="width-100 " htmlFor=" businessRegistrationNumber">Business Registration Number</label>
                        <div  >
                            <input
                                className={`border rounded p-2 ${formik.errors.businessRegistrationNumber&&formik.touched.businessRegistrationNumber&&"error"}`}
                                type="text"
                                style={{ width: "303px" }}
                                name="businessRegistrationNumber"
                                id="businessRegistrationNumber"
                                value={formik.values.businessRegistrationNumber}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.businessRegistrationNumber&&formik.touched.businessRegistrationNumber&&(
                                <p className=" text-danger">{formik.errors.businessRegistrationNumber}</p>
                            )}
                        </div>
                    </div>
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
                        <label style={{ width: "137px" }} htmlFor="ssmDocument">SSM Document</label>
                        <div  >
                            <input
                                className={`border rounded p-2 ${formik.errors.ssmDocument&&formik.touched.ssmDocument&&"error"}`}
                                type="text"
                                name="ssmDocument"
                                id="ssmDocument"
                                style={{ width: "303px" }}
                                value={formik.values.ssmDocument}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.ssmDocument&&formik.touched.ssmDocument&&(
                                <p className=" text-danger">{formik.errors.ssmDocument}</p>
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
                        <label style={{ width: "137px" }} htmlFor="postCode"></label>
                        <div  >
                            <input
                                className={`border rounded p-2  ${formik.errors.postCode&&formik.touched.postCode&&"error"}`}
                                type="text"
                                name="postCode"
                                id="postCode"
                                style={{ width: "303px" }}
                                placeholder="Post Code"
                                value={formik.values.postCode}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.postCode&&formik.touched.postCode&&(
                                <p className=" text-danger">{formik.errors.postCode}</p>
                            )}
                        </div>
                    </div>
                    <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                        <label style={{ width: "137px" }} htmlFor="no_of_staff">No. of Staff</label>
                        <div  >
                            <input
                                className={`border rounded p-2 ${formik.errors.no_of_staff&&formik.touched.no_of_staff&&"error"}`}
                                type="text"
                                name="no_of_staff"
                                id="no_of_staff"
                                style={{ width: "303px" }}
                                value={formik.values.no_of_staff}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.no_of_staff&&formik.touched.no_of_staff&&(
                                <p className=" text-danger">{formik.errors.no_of_staff}</p>
                            )}
                        </div>
                    </div>
                    <div className="mt-4 d-flex justify-content-between align-items-center flex-wrap" style={{ width: "450px" }} >
                        <label style={{ width: "137px" }} htmlFor="state"></label>
                        <div  >
                            <input
                                className={`border rounded p-2  ${formik.errors.state&&formik.touched.state&&"error"}`}
                                type="text"
                                name="state"
                                placeholder="State"
                                id="state"
                                style={{ width: "303px" }}
                                value={formik.values.state}
                                onChange={formik.handleChange}
                            />
                            {formik.errors.state&&formik.touched.state&&(
                                <p className=" text-danger">{formik.errors.state}</p>
                            )}
                        </div>
                    </div>
                    <div className="w-100 d-flex justify-content-end mt-3">
                        <button type="submit" className="btn btn-danger p-2 px-5" >Next</button>
                    </div>
                </form>

            </div>}
            {showDocs&&<Documents setStepState={setStepState} />}
        </>
    );
}
export default BusinessDetails;