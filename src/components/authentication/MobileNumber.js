
import { useState } from "react";
import { phone_codes } from "../api/constants";
import { useFormik } from "formik";
import * as yup from "yup";
const schema=yup.object().shape({
    phone_number: yup.string().required("Phone number is required"),
});



function MobileNumber({
    setStepState,
}) {
    const formik=useFormik({
        initialValues: {
            phone_number: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            
        }
    });
    const [mobileNumber,setMobileNumber]=useState("");
    return (
        <div className="mt-5  d-flex flex-column justify-content-center align-items-center">
            <h1>Mobile Number</h1>
            <div className="d-flex flex-column justify-content-center align-items-end">
                <div className="mt-3 d-flex gap-5 align-items-center justify-content-around flex-wrap ">
                    <span className="d-sm-block d-none">Mobile number</span>
                    <div className="d-flex gap-2 justify-content-center ">
                        <select className="text-center p-2 rounded border-danger" style={{ width: "80px" }}>
                            {
                                Object.entries(phone_codes).map(([key,value],index) => (
                                    <option key={index} value={key}>{value}</option>
                                ))
                            }
                        </select>
                        <input type="text" className="rounded border-danger p-2" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} />
                    </div>
                </div>
                <button type="button" onClick={() => { setStepState((el) => el+1) }} className="btn btn-danger px-5 p-2 mt-4">Next</button>
            </div>
        </div>
    )
}

export default MobileNumber;    