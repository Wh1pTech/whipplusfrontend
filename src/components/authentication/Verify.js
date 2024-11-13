import { profile } from '@/components/actions/AuthActions';
import BusinessDetails from '@/components/authentication/BusinessDetails';
import MobileNumber from '@/components/authentication/MobileNumber';
import VerifyEmailOtp from '@/components/authentication/VerifyEmailOtp';
import { setUser } from '@/redux/auth/user.slice';
import Router from 'next/router';
import { useEffect, useState } from 'react';
import { Step, Stepper } from 'react-form-stepper';
import { useDispatch } from 'react-redux';
import Documents from './Documents';
import Agreement from './Agreement';



function Verify() {
    const [stepState, setStepState] = useState(1);
    const dispatch = useDispatch();
    const token = localStorage.getItem('auth_token');

    useEffect(() => {
        profile((response, err) => {
            if (response) {
                dispatch(setUser({ ...response?.data }));
                Router.replace('/');
            } else {

            }
        });
    }, [token]);


    return <div div className='px-2'>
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
        {stepState == 1 &&
            <VerifyEmailOtp heading={"Email Verification"} subHeading={"Please insert the code sent to your email"} onSubmit={(code) => {
                console.log(code);
                setStepState(2);
            }} />

        }
        {
            stepState == 2 && <MobileNumber setStepState={setStepState} />
        }
        {stepState == 3 &&
            <VerifyEmailOtp heading={"Mobile Verification"} subHeading={"Please insert the code sent to your Mobile number"} onSubmit={(code) => {
                console.log(code);
                setStepState(4);
            }} />

        }

        {
            stepState == 4 && <BusinessDetails setStepState={setStepState} />
        }
        {
            stepState==5&&<Documents setStepState={setStepState} />
        }

        {
            stepState==6&&<Agreement setStepState={setStepState} />
        }



    </div>
}

export default Verify;