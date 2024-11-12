import { useFormik } from "formik";
import * as     yup from "yup";
const schema=yup.object().shape({
    businessName: yup.string().required("Business Name is required"),
    businessLocation: yup.string().required("Business Location is required"),
    email: yup.string().email().required("Email is required"),
    contactNumber: yup.string().required("Contact Number is required"),
    businessRegistrationNumber: yup.string().required("Business Registration Number is required"),
    businessAddress: yup.string().required("Business Address is required"),
    ssmDocument: yup.string().required("SSM Document is required"),
    city: yup.string().required("City is required"),
    state: yup.string().required("State is required"),
    postCode: yup.string().required("Post Code is required"),
    businessType: yup.string().required("Business Type is required"),
    no_of_staff: yup.number().required("Number of Staff is required"),
});



function BusinessDetails({
    setStepState
}) {
    const formik=useFormik({
        initialValues: {
            businessName: "",
            businessLocation: "",
            email: "",
            contactNumber: "",
            businessRegistrationNumber: "",
            businessAddress: "",
            ssmDocument: "",
            city: "",
            state: "",
            postCode: "",
            businessType: "",
            no_of_staff: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            console.log(values);
            setStepState(5);
            onSubmit(values);
        }
    });
    return (

        <form onSubmit={formik.handleSubmit} className="mt-3 container-sm  d-flex  flex-wrap justify-content-between">
            <div className="mt-4 d-flex justify-content-between align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="businessName">Business Name</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100   ${formik.errors.businessName&&formik.touched.businessName&&"error"}`}
                        type="text"
                        name="businessName"
                        id="businessName"

                        value={formik.values.businessName}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.businessName&&formik.touched.businessName&&(
                        <p className=" text-danger">{formik.errors.businessName}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="email">Email</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2  w-100  ${formik.errors.email&&formik.touched.email&&"error"}`}
                        type="email"
                        name="email"
                        id="email"

                        value={formik.values.email}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.email&&formik.touched.email&&(
                        <p className=" text-danger">{formik.errors.email}</p>
                    )}
                </div>
            </div>
            <div className=" mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="businessLocation">Business Location</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100 ${formik.errors.businessLocation&&formik.touched.businessLocation&&"error"}`}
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

            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="contactNumber">Contact Number</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100 ${formik.errors.contactNumber&&formik.touched.contactNumber&&"error"}`}
                        type="text"

                        name="contactNumber"
                        id="contactNumber"
                        value={formik.values.contactNumber}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.contactNumber&&formik.touched.contactNumber&&(
                        <p className=" text-danger">{formik.errors.contactNumber}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor=" businessRegistrationNumber">Business Registration Number</label>

                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100 ${formik.errors.businessRegistrationNumber&&formik.touched.businessRegistrationNumber&&"error"}`}
                        type="text"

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
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="businessAddress">Business Address</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100  ${formik.errors.businessAddress&&formik.touched.businessAddress&&"error"}`}
                        type="text"
                        name="businessAddress"
                        id="businessAddress"

                        value={formik.values.businessAddress}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.businessAddress&&formik.touched.businessAddress&&(
                        <p className=" text-danger">{formik.errors.businessAddress}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="ssmDocument">SSM Document</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100 ${formik.errors.ssmDocument&&formik.touched.ssmDocument&&"error"}`}
                        type="text"
                        name="ssmDocument"
                        id="ssmDocument"

                        value={formik.values.ssmDocument}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.ssmDocument&&formik.touched.ssmDocument&&(
                        <p className=" text-danger">{formik.errors.ssmDocument}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="city"></label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2  w-100 ${formik.errors.city&&formik.touched.city&&"error"}`}
                        type="text"
                        name="city"
                        id="city"
                        placeholder="City"
                        value={formik.values.city}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.city&&formik.touched.city&&(
                        <p className=" text-danger">{formik.errors.city}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="businessType">Type of Business </label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100  ${formik.errors.businessType&&formik.touched.businessType&&"error"}`}
                        type="text"
                        name="businessType"
                        id="businessType"
                        style={{ width: "60%" }}
                        value={formik.values.businessType}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.businessType&&formik.touched.businessType&&(
                        <p className=" text-danger">{formik.errors.businessType}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="postCode"></label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100  ${formik.errors.postCode&&formik.touched.postCode&&"error"}`}
                        type="text"
                        name="postCode"
                        id="postCode"
                        placeholder="Post Code"
                        value={formik.values.postCode}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.postCode&&formik.touched.postCode&&(
                        <p className=" text-danger">{formik.errors.postCode}</p>
                    )}
                </div>
            </div>




            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="no_of_staff">No. of Staff</label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100 ${formik.errors.no_of_staff&&formik.touched.no_of_staff&&"error"}`}
                        type="text"
                        name="no_of_staff"
                        id="no_of_staff"
                        value={formik.values.no_of_staff}
                        onChange={formik.handleChange}
                    />
                    {formik.errors.no_of_staff&&formik.touched.no_of_staff&&(
                        <p className=" text-danger">{formik.errors.no_of_staff}</p>
                    )}
                </div>
            </div>
            <div className="mt-4 d-flex justify-content-between  align-items-center" style={{ width: "40%" }}>
                <label style={{ width: "40%" }} htmlFor="state"></label>
                <div style={{ width: "60%" }} >
                    <input
                        className={`border rounded p-2 w-100  ${formik.errors.state&&formik.touched.state&&"error"}`}
                        type="text"
                        name="state"
                        placeholder="State"
                        id="state"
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


    );
}
export default BusinessDetails;