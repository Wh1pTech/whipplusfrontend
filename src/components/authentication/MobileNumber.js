
import { useRef,useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import PhoneInput from "react-phone-input-2";
import { verifyPhoneNumber } from "../actions";

const schema=yup.object().shape({
    contact_number: yup.object().required("Phone number is required"),
});



function MobileNumber({
    setStepState,
}) {
    const [loading,setLoading]=useState(false);
    const formik=useFormik({
        initialValues: {
            contact_number: {
                countryCode: 'US',
                dialCode: '',
                number: '',
            },
        },
        validationSchema: schema,
        onSubmit: (values) => {
            setLoading(true);
            console.log(values.contact_number);
            verifyPhoneNumber({ "mobile_number": values.contact_number.number },(response,err) => {
                if (response) {
                    setStepState((el) => el+1);
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });
        }
    });
    const contactInputRef=useRef(null);
    const handleSpanClick=() => {

        const dropdownButton=contactInputRef.current?.querySelector('.selected-flag');
        if (dropdownButton) {
            dropdownButton.click();
        }

    };
    return (
        <div className="mt-5  d-flex flex-column justify-content-center align-items-center" >
            <h1>Mobile Number</h1>
            <div className="d-flex flex-column justify-content-center align-items-end">
                <form onSubmit={formik.handleSubmit}>
                    <div className="mt-3 d-flex gap-5 align-items-center justify-content-around flex-wrap col-12">

                        <span className="d-sm-block d-none">Mobile number</span>
                        <div className="d-flex gap-2 justify-content-center mt-4 ">
                            <div className=" " ref={contactInputRef}>
                                <PhoneInput
                                    disabled={false}
                                    country={'us'}
                                    containerclassName="custom-phone-input "
                                    enableAreaCodes={true}
                                    name="contact_number"
                                    id="contact_number"
                                    placeholder="Contact Number"
                                    disableCountryCode={false}
                                    countryCodeEditable={false}
                                    value={formik.values.contact_number.number}
                                    onChange={(e,code) => {
                                        formik.setFieldValue("contact_number",{ ...code,number: e })
                                    }}
                                    inputClass={` custom-phone-input form-control w-100 ${formik.errors.contact_number&&formik.touched.contact_number&&"error"}`}
                                    dropdownclassName=" border border-end-0"
                                >
                                </PhoneInput>
                                <span className="selected-flag  country  cursor-pointer text-capitalize" onClick={() => handleSpanClick()}>{formik.values.contact_number.countryCode}<i className="position-absolute m-1 bi bi-chevron-down "></i></span>
                                {formik.errors.contact_number&&formik.touched.contact_number&&(
                                    <p className=" text-danger">{formik.errors.contact_number}</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <button disabled={loading} type="submit" className="btn btn-danger px-5 p-2 mt-4">
                        <span>{loading? 'loading...':'Next'}</span>
                    </button>
                </form>

            </div>
        </div>
    )
}

export default MobileNumber;    