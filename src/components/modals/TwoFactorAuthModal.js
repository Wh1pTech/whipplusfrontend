import React,{ useEffect,useState } from 'react';
import OtpInput from 'react-otp-input';
import { useFormik } from 'formik';
import { enable2factorAuth,valid2factorOTP } from '../actions';
import * as yup from 'yup';
import { useDispatch,useSelector } from 'react-redux';
import { setUser } from '@/redux/auth/user.slice';
import { ROLE } from '../constants/AppConstant';
import Router from 'next/router';

const schema=yup.object().shape({
  otp: yup.string().required('OTP is required'),
});

const TwoFactorAuthModal=({ code,qr,enable }) => {
  const [loading,setLoading]=useState(false);
  const dispatch=useDispatch();
  const user=useSelector(state => state.data.user);

  const formik=useFormik({
    initialValues: {
      otp: '',
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      setLoading(true); // Start loading
      if (enable) {
        enable2factorAuth(values,(response,err) => {
          if (response) {
            const user=response.data.user;
            const permissions = response?.data?.permissions;
            dispatch(setUser({ ...response?.data?.user, permissions: response?.data?.permissions, token: response?.data?.token,branch: response?.data?.branch,google2fa_auth: response?.data?.google2fa_auth }));
            localStorage.setItem('auth_profile',JSON.stringify(user));
            localStorage.setItem('permissions', JSON.stringify(permissions));
            document.getElementById("twoFactorModalPopup").click();
          } else {
            formik.setSubmitting(false);
            setLoading(false);
          }
        });
      } else {
        valid2factorOTP(values,(response,err) => {
          if (response) {
            const user=response.data.user;
            const permissions = response.data.permissions;
            dispatch(setUser({ ...response?.data?.user,permissions: response?.data?.permissions, token: response?.data?.token,branch: response?.data?.branch,google2fa_auth: response?.data?.google2fa_auth }));
            localStorage.setItem('auth_profile',JSON.stringify(user));
            localStorage.setItem('permissions', JSON.stringify(permissions));
            document.getElementById("twoFactorModalPopup").click();
            if (user.role===ROLE.SUPERADMIN) {
              Router.push('/dashboard');
            } else if (user.steps>=6&&user.role!==ROLE.SUPERADMIN) {
              Router.push('/logistics/menu');
            } else {
              Router.push(`/signup/verify?step=${Number(user.steps)+Number(1)}`);
            }
          } else {
            console.error(err);
            setLoading(false);
            formik.setSubmitting(false);

          }
        });
      }
    },
  });

  return (
    <>
      <button
        id="twoFactorModalPopup"
        data-bs-toggle="modal"
        data-bs-target="#twoFactorModal"
        className="d-none"
      >
        Open Modal
      </button>

      <div className="modal fade modal-lg" id='twoFactorModal' tabIndex="-1" aria-labelledby="twoFactorModalLabel" aria-hidden="false">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body">
              <form onSubmit={formik.handleSubmit}>
                <div className='p-5 d-flex flex-column align-items-center gap-5 overflow-auto'>
                  <div className='col-sm-10 col-12 d-flex flex-column justify-content-center align-items-center gap-5'>
                    <h2 className='text-center'>Enter Google Authenticator OTP</h2>
                    {code&&qr&&(
                      <div className="mt-4 p-3 border border-primary rounded d-flex flex-column align-items-center">
                        <h6>Setup Key</h6>
                        <p className="fs-20 fw-bold" style={{ letterSpacing: "1em" }}>{code}</p>
                        <span>Or</span>
                        <h6 className='mt-2'>Qr Code</h6>
                        <img src={qr} alt="QR Code" />
                      </div>
                    )}
                    <div className='d-flex gap-4 flex-wrap col-10 align-items-center justify-content-start'>
                      <OtpInput
                        containerStyle={{ margin: "auto" }}
                        value={formik.values.otp}
                        onChange={(otp) => formik.setFieldValue('otp',otp)}
                        numInputs={6}
                        renderSeparator={<span></span>}
                        renderInput={(props) =>
                          <input {...props} style={{ width: "57px",height: "70px",fontSize: "20px" }} className="mx-3 text-center border rounded border-danger" />
                        }
                      />
                    </div>
                  </div>

                  <div className='d-flex gap-3 justify-content-between'>
                    <button type="button" className="btn btn-light px-5" data-bs-dismiss="modal">
                      Cancel
                    </button>
                    <button type="submit" className='btn btn-primary px-5' disabled={loading}>
                      {loading? 'Verifying...':'Verify'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TwoFactorAuthModal;
