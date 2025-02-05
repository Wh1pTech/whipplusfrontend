import BusinessDetails from '@/components/authentication/BusinessDetails';
import MobileNumber from '@/components/authentication/MobileNumber';
import VerifyEmailOtp from '@/components/authentication/VerifyEmailOtp';
import { useEffect, useState } from 'react';
import { Step, Stepper } from 'react-form-stepper';
import Documents from './Documents';
import Agreement from './Agreement';
import { LogoutAction, verifyEmail, verifyMobileCode } from '../actions';
import Congratulation from './Congratulation';
import Router from 'next/router';
import { useSelector } from 'react-redux';


function Verify() {
    const [stepState, setStepState] = useState(0);
    const user = useSelector(state => state.data.user);

    useEffect(() => {
        if (user) {
            setStepState(user?.steps == 0 ? 1 : user?.steps);
        }
    }, [user]);

    return <div div className='px-2'>
        {/* <div className='container mt-2'>
            <button className="mb-3 btn btn-primary fw-semibold" onClick={() => { if (stepState>=1) setStepState(stepState-1) }
            }><i className="bi bi-chevron-left"></i>Back</button>
        </div> */}
        {user?.steps > 5 && <button className="btn btn-danger" href="/login" onClick={() => LogoutAction()}>Log out</button>}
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
        {
            stepState == 0 &&
            <div className='container text-center mt-5 '>
                <h1>Loading...</h1>
            </div>
        }

        {stepState == 1 &&
            <VerifyEmailOtp heading={"Email Verification"} subHeading={"Please insert the code sent to your email"} onSubmit={(code, setLoading) => {
                setLoading(true);
                verifyEmail({ verification_code: code }, (response, err) => {
                    if (response) {
                        setStepState(2);
                        setLoading(false);
                    } else {
                        setLoading(false);
                        console.log(err);
                    }
                });
            }} />
        }
        {
            stepState == 2 && <MobileNumber setStepState={setStepState} />
        }
        {stepState == 3 &&
            <VerifyEmailOtp heading={"Mobile Verification"} subHeading={"Please insert the code sent to your Mobile number"} onSubmit={(code, setLoading) => {
                setLoading(true);
                verifyMobileCode({ verification_code: code }, (response, err) => {
                    if (response) {
                        setStepState(4);
                        setLoading(false);
                    } else {
                        setLoading(false);
                        console.log(err);
                    }
                });
            }} />

        }

        {
            stepState == 4 && <BusinessDetails setStepState={setStepState} />
        }
        {/* {
            stepState==5&&<Documents setStepState={setStepState} />
        } */}
        {
            stepState == 5 && <Agreement setStepState={setStepState} />
        }
        {
            stepState == 6 && <Congratulation />
        }



    </div>
}

export default Verify;