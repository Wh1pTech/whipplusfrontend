
import React,{ useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { changePassword,disable2factorAuth,enable2factorAuth,Show2factorAuth } from "@/components/actions";
import { useDispatch,useSelector } from "react-redux";
import { setUser } from "@/redux/auth/user.slice";
import TwoFactorAuthModal from "@/components/modals/TwoFactorAuthModal";

const schema=yup.object().shape({
  current_password: yup.string().required('Current password is a required field'),
  new_password: yup.string().required(' password is a required field'),
  confirm_password: yup.string()
    .oneOf([yup.ref('new_password'),null],'Passwords must match').required('Confirm password is a required field'),
});


function SecurityTab() {
  const user=useSelector(state => state.data.user);
  const [twoFactorData,setTwoFactorData]=useState({});
  const dispatch=useDispatch();
  const [showPassword,setShowPassword]=useState({
    new_password: false,
    current_password: false,
    confirm_password: false
  });

  const formik=useFormik({
    initialValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
    validationSchema: schema,
    onSubmit: (values) => {
      let payload={
        current_password: values.current_password,
        new_password: values.new_password,
        new_password_confirmation: values.confirm_password,
      }
      changePassword(payload,(response,err) => {
        if (response) {
          formik.setSubmitting(false);
        } else {
          formik.setSubmitting(false);
          console.log(err);
        }
      }
      )


    }
  });


  const updateTwoFactor=(e) => {

    if (e.target.checked) {
      Show2factorAuth((response,err) => {
        if (response) {
          setTwoFactorData(response);
          document.getElementById("twoFactorModalPopup").click();
        } else {
          console.log(err);
        }
      }
      )

    } else {
      disable2factorAuth({},(response,err) => {
        if (response) {
          const user=response.data.user;
          const permissions = response?.data?.permissions;
          dispatch(setUser({ ...response?.data?.user, permissions: response?.data?.permissions, token: response?.data?.token,branch: response?.data?.branch,google2fa_auth: response?.data?.google2fa_auth }));
          localStorage.setItem('auth_profile',JSON.stringify(user));
          localStorage.setItem('permissions', JSON.stringify(permissions));
          formik.setSubmitting(false);
        } else {
          formik.setSubmitting(false);
          console.log(err);
        }

      })
    }
  }

  const togglePasswordVisibility=(field) => {
    setShowPassword((prevState) => ({
      ...prevState,
      [field]: !prevState[field],
    }));
  };

  return (
    <div>
      <form onSubmit={formik.handleSubmit}>
        <div className="d-flex flex-row align-items-center">
          <div>
            <h3 className="fs-18">Security information</h3>
            <p className="fs-14 text-lightgray mb-0">Update security details here.</p>
          </div>
          {/* <div className="ms-auto">
            <button type="button" className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold"><i className="bi bi-pencil me-2"></i>Edit</button>
          </div> */}
        </div>
        <hr className="py-2" />
        <div className="mb-3 row">
          <label htmlFor="current_password" className="col-sm-4 col-form-label  fs-14">Current Password</label>
          <div className="col-sm-8 password-section">
            <input type={showPassword.current_password? 'text':'password'} name="current_password" className={`form-control p-2 ${formik.errors.current_password&&formik.touched.current_password&&"error"}`} id="current_password" placeholder="Enter current password" onChange={formik.handleChange} />
            <span
              className={`bi ${showPassword.current_password? 'bi-eye-slash':'bi-eye'}`}
              onClick={() => togglePasswordVisibility('current_password')}
            ></span>
          </div>
          {formik.errors.current_password&&formik.touched.current_password&&(
            <p className="text-end text-danger">{formik.errors.current_password}</p>
          )}
        </div>
        <div className="mb-3 row">
          <label htmlFor="new_password" className="col-sm-4 col-form-label  fs-14">New Password</label>
          <div className="col-sm-8 password-section">
            <input type={showPassword.new_password? 'text':'password'} name="new_password" className={`form-control input-lg p-2 ${formik.errors.new_password&&formik.touched.new_password&&"error"}`} id="new_password" placeholder="Enter new password" onChange={formik.handleChange} />
            <span
              className={`bi ${showPassword.new_password? 'bi-eye-slash':'bi-eye'}`}
              onClick={() => togglePasswordVisibility('new_password')}
            ></span>
          </div>
          {
            formik.errors.new_password&&formik.touched.new_password&&(
              <p className="text-end text-danger">{formik.errors.new_password}</p>
            )
          }
        </div >
        <div className="mb-3 row">
          <label htmlFor="confirm_password" className="col-sm-4 col-form-label  fs-14">Confirm New Password</label>
          <div className="col-sm-8 password-section">
            <input type={showPassword.confirm_password? 'text':'password'} name="confirm_password" className={`form-control p-2 ${formik.errors.confirm_password&&formik.touched.confirm_password&&"error"}`} id="confirm_password" placeholder="Re-type new password" onChange={formik.handleChange} />
            <span
              className={`bi ${showPassword.confirm_password? 'bi-eye-slash':'bi-eye'}`}
              onClick={() => togglePasswordVisibility('confirm_password')}
            ></span>
          </div>
          {formik.errors.confirm_password&&formik.touched.confirm_password&&(
            <p className="text-end text-danger">{formik.errors.confirm_password}</p>
          )}
        </div>
        <div className="mb-3 row">
          <label for="flexSwitchCheckChecked">{!user?.google2fa_auth? "Enable":"Disable"} Google 2Factor Authentication</label>
          <div class="form-check form-switch d-flex align-items-center m-2">
            <input onClick={(e) => updateTwoFactor(e)} class="form-check-input" checked={user?.google2fa_auth} type="checkbox" role="switch" id="flexSwitchCheckChecked" />
          </div>
        </div>
        {/* <div className="mb-3 row">
          <div className="mt-4 p-3 border border-primary rounded">
            <h5>Your One-Time Password (OTP):</h5>
            <p className="fs-20 fw-bold " style={{ letterSpacing: "1em" }} >{twoFactorOtpCode}</p>
            <p>Please enter this code in your Google Authenticator app.</p>
          </div>
        </div> */}

        <div className="my-5 text-end">
          <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle">Cancel</button>
          <button disabled={formik.isSubmitting} type="submit" className="btn btn-primary px-3 ms-3">
            <span>{formik.isSubmitting? 'loading...':'Save'}</span>
          </button>
        </div>
      </form >
      <TwoFactorAuthModal qr={twoFactorData?.qr_code} code={twoFactorData?.secret_key} enable={true} />
    </div >
  );
}

export default SecurityTab;