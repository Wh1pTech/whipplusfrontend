import BusinessDetails from '@/components/authentication/BusinessDetails';
import MobileNumber from '@/components/authentication/MobileNumber';
import VerifyEmailOtp from '@/components/authentication/VerifyEmailOtp';
import { useEffect,useState } from 'react';
import { Step,Stepper } from 'react-form-stepper';
import Documents from './Documents';
import Agreement from './Agreement';
import { profile,verifyEmail } from '../actions';
import Congratulation from './Congratulation';

function Verify() {

    let step=user?.step;
    if (step<0||step>5||isNaN(step)) {
        step=1;
    }
    if (step==undefined) {
        step=2;
    }

    const [stepState,setStepState]=useState(step);
    useEffect(() => {
        profile({},(response,err) => {
            if (response) {
                setStepState(response?.data?.step);
            } else {
                console.log(err);
            }
        }
        );
    },[]);


    return <div div className='px-2'>
        <div className='container mt-2'>
            <button className="mb-3 btn btn-primary fw-semibold" onClick={() => { if (stepState>step) setStepState(stepState-1) }
            }><i class="bi bi-chevron-left"></i>Back</button>
        </div>
        <div className='d-none d-sm-block'>
            <Stepper activeStep={stepState} >
                <Step label="Sign Up" />
                <Step label="Verify" />
                <Step label="Personal Details" />
                <Step label="Verify Mobile" />
                <Step label="Business Details" />
                <Step label="Agreement" />
                <Step label="Complete" />
            </Stepper>
        </div>

        {stepState==1&&
            <VerifyEmailOtp heading={"Email Verification"} subHeading={"Please insert the code sent to your email"} onSubmit={(code) => {
                verifyEmail({ verification_code: code },(response,err) => {
                    if (response) {
                        setStepState(2);
                    } else {
                        console.log(err);
                    }
                });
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
        {
            stepState==5&&<Documents setStepState={setStepState} />
        }

        {/* {
            stepState==6&&<Agreement setStepState={setStepState} />
        } */}
        {
            stepState==6&&<Congratulation setStepState={setStepState} />
        }



    </div>
}

export default Verify;