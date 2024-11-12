import BusinessDetails from '@/components/authentication/BusinessDetails';
import MobileNumber from '@/components/authentication/MobileNumber';
import VerifyEmailOtp from '@/components/authentication/VerifyEmailOtp';
import { useState } from 'react';
import { Step,Stepper } from 'react-form-stepper';



function Verify() {
    const [stepState,setStepState]=useState(4);

    return <>
        <Stepper activeStep={stepState}>
            <Step label="Sign Up" />
            <Step label="Verify" />
            <Step label="Personal Details" />
            <Step label="Verify Mobile" />
            <Step label="Business Details" />
            <Step label="Agreement" />
            <Step label="Complete" />
        </Stepper>
        {stepState==1&&
            <VerifyEmailOtp heading={"Email Verification"} subHeading={"Please insert the code sent to your email"} onSubmit={(code) => {
                console.log(code);
                setStepState(2);
            }} />

        }
        {
            stepState==2&&<MobileNumber setStepState={setStepState} />
        }
        {stepState==3&&
            <VerifyEmailOtp heading={"Mobile Verification"} subHeading={"Please insert the code sent to your Mobile number"} onSubmit={(code) => {
                console.log(code);
                setStepState(4);
            }} />

        }

        {
            stepState==4&&<BusinessDetails setStepState={setStepState} />
        }
        {/* {
            stepState==5    &&<BusinessDetails setStepState={setStepState} />
        } */}


    </>
}

export default Verify;