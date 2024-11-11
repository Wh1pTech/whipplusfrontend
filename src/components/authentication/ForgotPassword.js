
import { useFormik } from "formik";
import Image from "next/image";
import * as yup from "yup";

const schema = yup.object().shape({
    email: yup.string().email().required(),
    password: yup.string().min(8).required(),
});


function ForgotPassword() {

    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            console.log(values);
        }
    });

    return (
        <div className="container">
            <div className="d-flex justify-content-center align-items-center my-auto">
                <div className="my-auto">
                    <div className="keyhole-cicle align-content-center text-center">
                        <div className="m-auto">
                            <img src="/assets/images/keyhole-circle.png" />
                        </div>
                    </div>
                    <h1 className="lh-lg">Forgot Password?</h1>
                    <p className="lh-lg">No worries, we’ll send you the reset instructions.</p>
                    <div>
                        <form onSubmit={formik.handleSubmit}>
                            {/* <div className="form-group">
                                <label className="mb-2" htmlFor="email">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    className="form-control"
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                /> */}
                            <div class="input-group mb-3">
                                <span class="input-group-text bg-white" htmlFor="email" id="email">
                                    <svg width="18px" height="18px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#e60000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#e60000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#e60000" stroke-width="2" stroke-linecap="round"></rect> </g></svg>
                                </span>
                                <input type="email"
                                    name="email"
                                    id="email"
                                    className="form-control forgot border-left-none"
                                    value={formik.values.email}
                                    onChange={formik.handleChange} />
                            </div>

                            {formik.errors.email && formik.touched.email && (
                                <p>{formik.errors.email}</p>
                            )}
                            {/* </div> */}
                            <button className="fw-medium btn btn-danger w-100 my-4 p-2" type="submit">Reset Password</button>
                        </form>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;