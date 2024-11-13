import { resetPassword } from '@/components/actions/AuthActions';
import { useFormik } from 'formik';
import { useRouter } from 'next/router'
import React from 'react'
import * as Yup from 'yup';

const schema=Yup.object().shape({
    password: Yup.string().required('Password is required'),
    confirmPassword: Yup.string().required('Confirm Password is required').oneOf([Yup.ref('password'),null],'Passwords must match')
});

const ResetPassword=() => {
    const query=useRouter().query;
    const { email,token }=query;

    const formik=useFormik({
        initialValues: {
            password: '',
            confirmPassword: '',
        },
        validationSchema: schema,
        onSubmit: (values) => {
            let payload={
                password: values.password,
                password_confirmation: values.confirmPassword,
                email: email,
                token: token,
            }

            resetPassword(payload,(response,err) => {
                if (response) {
                    console.log(response);
                } else {
                    console.log(err);

                }
            });

            console.log(values);
        },
    });


    return (
        <div className="container container-fluid">
            <div className="d-flex py-5 justify-content-center align-items-center my-auto">
                <div className="my-auto text-center">
                    <div className="keyhole-cicle align-content-center text-center">
                        <div className="m-auto">
                            <img src="/assets/images/keyhole-circle.png" />
                        </div>
                    </div>
                    <h1 className="lh-lg">Insert Password</h1>
                    <div>
                        <form onSubmit={formik.handleSubmit}>
                            <div className="form-group text-start">
                                <label className="mb-2 fs-14" htmlFor="password">Password</label>
                                <div className="input-group mb-3">
                                    <span className={`input-group-text bg-white ${formik.errors.password&&formik.touched.password&&"error"}`} htmlFor="password" id="password">
                                        <svg width="18px" height="18px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#e60000"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#e60000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#e60000" strokeWidth="2" strokeLinecap="round"></rect> </g></svg>
                                    </span>
                                    <input type="password"
                                        name="password"
                                        id="password"
                                        className={`form-control forgot border-left-none ${formik.errors.password&&formik.touched.password&&"error"}`}
                                        value={formik.values.password}
                                        onChange={formik.handleChange} />
                                </div>

                                {formik.errors.password&&formik.touched.password&&(
                                    <p className="text-danger">{formik.errors.password}</p>
                                )}
                            </div>
                            <div className="form-group text-start">
                                <label className="mb-2 fs-14" htmlFor="confirmPassword">Confirm Password</label>
                                <div className="input-group mb-3">
                                    <span className={`input-group-text bg-white ${formik.errors.confirmPassword&&formik.touched.confirmPassword&&"error"}`} htmlFor="confirmPassword" id="confirmPassword">
                                        <svg width="18px" height="18px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#e60000"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#e60000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#e60000" strokeWidth="2" strokeLinecap="round"></rect> </g></svg>
                                    </span>
                                    <input type="password"
                                        name="confirmPassword"
                                        id="confirmPassword"
                                        className={`form-control forgot border-left-none ${formik.errors.confirmPassword&&formik.touched.confirmPassword&&"error"}`}
                                        value={formik.values.confirmPassword}
                                        onChange={formik.handleChange} />
                                </div>

                                {formik.errors.confirmPassword&&formik.touched.confirmPassword&&(
                                    <p className="text-danger">{formik.errors.confirmPassword}</p>
                                )}
                            </div>
                            <button className="fw-medium btn btn-danger w-100 my-4 p-2" type="submit">Reset Password</button>
                        </form>
                        <p className="text-center mt-5 cursor-pointer" onClick={() => Router.push('/login')}>
                            <svg width="24px" height="24px" viewBox="0 0 512 512" version="1.1" xmlns="http://www.w3.org/2000/svg" fill="#667080" stroke="#667080"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier">  <g id="Layer_1"></g> <g id="Layer_2"> <g> <path className="st0" d="M217,129.88c-6.25-6.25-16.38-6.25-22.63,0L79.61,244.64c-0.39,0.39-0.76,0.8-1.11,1.23 c-0.11,0.13-0.2,0.27-0.31,0.41c-0.21,0.28-0.42,0.55-0.62,0.84c-0.14,0.21-0.26,0.43-0.39,0.64c-0.14,0.23-0.28,0.46-0.41,0.7 c-0.13,0.24-0.24,0.48-0.35,0.73c-0.11,0.23-0.22,0.45-0.32,0.68c-0.11,0.26-0.19,0.52-0.28,0.78c-0.08,0.23-0.17,0.46-0.24,0.69 c-0.09,0.29-0.15,0.58-0.22,0.86c-0.05,0.22-0.11,0.43-0.16,0.65c-0.08,0.38-0.13,0.76-0.17,1.14c-0.02,0.14-0.04,0.27-0.06,0.41 c-0.11,1.07-0.11,2.15,0,3.22c0.01,0.06,0.02,0.12,0.03,0.18c0.05,0.46,0.12,0.92,0.21,1.37c0.03,0.13,0.07,0.26,0.1,0.39 c0.09,0.38,0.18,0.76,0.29,1.13c0.04,0.13,0.09,0.26,0.14,0.4c0.12,0.36,0.25,0.73,0.4,1.09c0.05,0.11,0.1,0.21,0.15,0.32 c0.17,0.37,0.34,0.74,0.53,1.1c0.04,0.07,0.09,0.14,0.13,0.21c0.21,0.38,0.44,0.76,0.68,1.13c0.02,0.03,0.04,0.06,0.06,0.09 c0.55,0.81,1.18,1.58,1.89,2.29l114.81,114.81c3.12,3.12,7.22,4.69,11.31,4.69s8.19-1.56,11.31-4.69c6.25-6.25,6.25-16.38,0-22.63 l-87.5-87.5h291.62c8.84,0,16-7.16,16-16s-7.16-16-16-16H129.51L217,152.5C223.25,146.26,223.25,136.13,217,129.88z"></path> </g> </g> </g>
                            </svg> <span className="text-lightgray fs-12">Back to log in</span></p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ResetPassword