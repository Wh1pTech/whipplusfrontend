
import React,{ useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { changePassword,disable2factorAuth,enable2factorAuth,Show2factorAuth, getNinjaVanOAuthRedirect, processNinjaVanCallback, getNinjaVanConnectionStatus, disconnectNinjaVan } from "@/components/actions";
import { useDispatch,useSelector } from "react-redux";
import { setUser } from "@/redux/auth/user.slice";
import TwoFactorAuthModal from "@/components/modals/TwoFactorAuthModal";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import ScheltonIntegrationCard from "@/components/loaders/ScheltonIntegrationCard";
import Router from 'next/router';

const schema=yup.object().shape({
  current_password: yup.string().required('Current password is a required field'),
  new_password: yup.string().required(' password is a required field'),
  confirm_password: yup.string()
    .oneOf([yup.ref('new_password'),null],'Passwords must match').required('Confirm password is a required field'),
});


function SecurityTab() {
  const user=useSelector(state => state.data.user);
  const [twoFactorData,setTwoFactorData]=useState({});
  const [ninjaVanStatus, setNinjaVanStatus] = useState({
    isConnected: false,
    isLoading: false,
    error: null,
    connectionData: {},
    isInitialLoading: true
  });
  const dispatch=useDispatch();
  const [showPassword,setShowPassword]=useState({
    new_password: false,
    current_password: false,
    confirm_password: false
  });

  // NinjaVan OAuth integration
  const handleNinjaVanConnect = () => {
    setNinjaVanStatus(prev => ({ ...prev, isLoading: true, error: null }));
    
    getNinjaVanOAuthRedirect((response, err) => {
      if (response && response.success) {
        // Redirect to the OAuth URL returned by the API
        if (response.data && response.data.url) {
          Router.push(response.data.url);
        } else {
          setNinjaVanStatus(prev => ({ 
            ...prev, 
            isLoading: false, 
            error: 'No redirect URL received from server' 
          }));
        }
      } else {
        setNinjaVanStatus(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: err?.response?.data?.message || 'Failed to connect with NinjaVan' 
        }));
      }
    });
  };

  // Note: OAuth callback handling is now done in dedicated pages:
  // - /ninjavan/auth/success - for successful OAuth completion
  // - /ninjavan/auth/failure - for OAuth errors
  // - /ninjavan/auth/retry - for retrying the OAuth flow

  // Check connection status on component mount
  React.useEffect(() => {
    getNinjaVanConnectionStatus((response, err) => {
      if (response && response.success) {
        // Check if user has valid tokens for connection
        const hasValidTokens = response.data?.has_access_token && response.data?.has_refresh_token;
        setNinjaVanStatus(prev => ({ 
          ...prev, 
          isConnected: hasValidTokens || false,
          connectionData: response.data || {},
          isInitialLoading: false
        }));
      } else {
        setNinjaVanStatus(prev => ({ 
          ...prev, 
          error: err?.response?.data?.message || 'Failed to check connection status',
          isInitialLoading: false
        }));
      }
    });
  }, []);

  // Handle NinjaVan disconnect
  const handleNinjaVanDisconnect = () => {
    confirmAlert({
      title: 'Disconnect from NinjaVan',
      message: 'Are you sure you want to disconnect from NinjaVan? This will remove your access to NinjaVan shipping services.',
      buttons: [
        {
          label: 'Cancel',
          onClick: () => {}
        },
        {
          label: 'Disconnect',
          onClick: () => {
            setNinjaVanStatus(prev => ({ ...prev, isLoading: true, error: null }));
            
            disconnectNinjaVan((response, err) => {
              if (response && response.success) {
                // Update local state to reflect disconnected status
                setNinjaVanStatus(prev => ({
                  ...prev,
                  isConnected: false,
                  isLoading: false,
                  connectionData: {},
                  error: null
                }));
              } else {
                setNinjaVanStatus(prev => ({
                  ...prev,
                  isLoading: false,
                  error: err?.response?.data?.message || 'Failed to disconnect from NinjaVan'
                }));
              }
            });
          }
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
      overlayClassName: 'react-confirm-alert-overlay'
    });
  };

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

        {/* NinjaVan Integration Section */}
        <div className="mb-4">
          <h4 className="fs-16 fw-semibold mb-3">Third-Party Integrations</h4>
          {ninjaVanStatus.isInitialLoading ? (
            <ScheltonIntegrationCard />
          ) : (
            <div className="p-3 border rounded bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fs-14 fw-semibold mb-1">NinjaVan Shipping</h5>
                  <p className="fs-12 text-muted mb-0">
                    {ninjaVanStatus.isConnected 
                      ? `Connected (${ninjaVanStatus.connectionData?.mode || 'production'} mode) - You can now use NinjaVan shipping services` 
                      : "Connect your account to use NinjaVan shipping services"
                    }
                  </p>
                  {ninjaVanStatus.connectionData?.mode && (
                    <p className="fs-12 text-info mb-0">
                      Mode: {ninjaVanStatus.connectionData.mode} | 
                      Client ID: {ninjaVanStatus.connectionData.client_id}
                    </p>
                  )}
                  {ninjaVanStatus.error && (
                    <p className="fs-12 text-danger mb-0 mt-1">{ninjaVanStatus.error}</p>
                  )}
                </div>
                <div>
                  {ninjaVanStatus.isConnected ? (
                    <div className="text-end">
                      <span className="badge bg-success fs-12 mb-2">Connected</span>
                      <br />
                      <div className="d-flex gap-2 justify-content-end">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          onClick={handleNinjaVanConnect}
                          disabled={ninjaVanStatus.isLoading}
                        >
                          <i className="bi bi-arrow-clockwise me-1"></i>
                          Reconnect
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          onClick={handleNinjaVanDisconnect}
                          disabled={ninjaVanStatus.isLoading}
                        >
                          {ninjaVanStatus.isLoading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                              Disconnecting...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-x-circle me-1"></i>
                              Disconnect
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={`btn btn-primary btn-sm ${ninjaVanStatus.isLoading ? 'disabled' : ''}`}
                      onClick={handleNinjaVanConnect}
                      disabled={ninjaVanStatus.isLoading}
                    >
                      {ninjaVanStatus.isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Connecting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-truck me-2"></i>
                          Connect with NinjaVan
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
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