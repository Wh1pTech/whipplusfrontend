
import { useFormik } from "formik";
import * as yup from "yup";
import { signup } from "../actions";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/auth/user.slice";
import Router from "next/router";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";

const schema = yup.object().shape({
    email: yup.string().email().required("Email is required"),
    name: yup.string().required("Name is required"),
    // user_name: yup.string().required("User name is required"),
    password: yup.string().min(8).required("Password is required"),
});


function Signup() {

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
            name: "",
            user_name: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            setLoading(true);
            let payload = {
                email: values.email,
                password: values.password,
                name: values.name,
                user_name: values.user_name,
                confirm_password: values.password,
            }

            signup(payload, (response, err) => {
                if (response) {
                    toast.success('Signup Successful');
                    dispatch(setUser({ ...response?.data?.user, token: response?.data?.token }));
                    localStorage.setItem('auth_token', response?.data?.token);
                    Router.push('/signup/verify');
                } else {
                    setLoading(false);
                    console.log(err);
                }
            });
        }
    });

    const togglePasswordVisibility = (field) => {
        setShowPassword(!showPassword);
    };

    return (
        < div className="d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
            <div className="w-100 h-100 d-flex justify-content-center align-items-center flex-column">
                <div className="d-flex justify-content-center align-items-center  flex-column gap-2">
                    <h2>Sign Up</h2>
                </div>
                <form className="d-flex  flex-column gap-3  container-sm" style={{ maxWidth: "475px" }} onSubmit={formik.handleSubmit}>
                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="email">Email</label>
                        <input
                            className={`border rounded p-2  ${formik.errors.email && formik.touched.email && "error"}`}
                            type="email"
                            name="email"
                            placeholder="Insert Email"
                            id="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.email && formik.touched.email && (
                            <span className=" text-danger">{formik.errors.email}</span>
                        )}
                    </div>

                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="name">Name</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.name && formik.touched.name && "error"}`}
                            type="text"
                            name="name"
                            placeholder="Insert Name"
                            id="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.name && formik.touched.name && (
                            <span className=" text-danger">{formik.errors.name}</span>
                        )}
                    </div>
                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="user_name">User Name</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.user_name && formik.touched.user_name && "error"}`}
                            type="text"
                            name="user_name"
                            placeholder="Insert Username"
                            id="User name"
                            value={formik.values.user_name}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.user_name && formik.touched.user_name && (
                            <span className=" text-danger">{formik.errors.user_name}</span>
                        )}
                    </div>


                    <div className="d-flex  flex-column gap-2 password-signin">
                        <label htmlFor="password">Password</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.password && formik.touched.password && "error"}`}
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            placeholder="Insert Password"
                            id="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                        />
                        <span
                            className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                            onClick={() => togglePasswordVisibility()}
                        ></span>
                    </div>
                    {formik.errors.password && formik.touched.password && (
                        <span className=" text-danger">{formik.errors.password}</span>
                    )}
                    <div className="d-flex gap-2 justify-content-center align-items-start">
                        <input type="checkbox" name="emailCheckbox" id="emailCheckbox" className="mt-1" />
                        <span className="">Get emails from Whip about product updates, industry, news, and events. You can unsubscribe at any time. Privacy Policy. </span>
                    </div>
                    <button disabled={formik.isSubmitting || loading} type="submit" className="p-2 btn btn-danger" >
                        <span>{(formik.isSubmitting || loading) ? 'loading...' : 'Next'}</span>
                    </button>
                </form>
            </div>

            <div style={{ width: "65%" }} className="h-100 d-lg-flex d-none">
                <img style={{ height: "100vh", width: "100%" }} src="/assets/images/iStock-942520110.png" alt="login" />
            </div>

        </div>
    );
}

export default Signup;