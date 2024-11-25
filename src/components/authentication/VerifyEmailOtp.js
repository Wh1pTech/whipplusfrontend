import { useState } from "react";
import OtpInput from 'react-otp-input';

function VerifyEmailOtp({
    heading,
    subHeading,
    onSubmit,
}) {
    const [otp,setOtp]=useState("");
    const [loading,setLoading]=useState(false);

    return (
        <div className="m-5 d-flex justify-content-center flex-column align-items-center">
            <div className=" m-3 d-flex flex-column align-items-center justify-content-center">
                <h2 >{heading}</h2>
                <span className="text-center">{subHeading}</span>
            </div>
            <div className="d-flex flex-column align-items-center">
                <OtpInput
                    value={otp}
                    onChange={setOtp}
                    numInputs={4}
                    renderSeparator={<span></span>}
                    renderInput={(props) => <input {...props
                    } style={{
                        width: "57px",
                        height: "70px",
                        fontSize: "20px",
                    }}
                        className=" mx-3 text-center border rounded border-danger"

                    />}
                />
                <button disabled={loading} type="button" onClick={ () => {
                         onSubmit(otp,setLoading)
                  
                }} className="btn btn-danger px-5 p-2 mt-4">
                    <span>{loading? 'loading...':'Next'}</span>
                </button>
            </div>
        </div>
    );
}

export default VerifyEmailOtp;