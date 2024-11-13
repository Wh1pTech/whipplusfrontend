
import { useFormik } from "formik";
import * as yup from "yup";
import { login, profile } from "../actions/AuthActions";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/auth/user.slice";
import Router from "next/router";
import { toast } from "react-toastify";
import { useEffect } from "react";

const schema = yup.object().shape({
    email: yup.string().email().required("Email is required"),
    password: yup.string().min(8).email().required("Password is required"),
});


function Login() {
    const dispatch = useDispatch();
    const token = localStorage.getItem('auth_token');

    useEffect(() => {
        if (token) {
            console.log('profile login');
            profile(async (response, err) => {
                if (response) {
                    await dispatch(setUser({ ...response?.data }));
                    Router.replace('/');
                } else {
                }
            });
        }

    }, [token]);

    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            let payload = {
                email: values.email,
                password: values.password,
            }
            login(payload, async (response, err) => {
                if (response) {
                    await dispatch(setUser({ ...response?.data }));
                    toast.success('Login Successful');
                    Router.replace('/dashboard');
                } else {
                    console.log(err);
                }

            });
        }
    });

    return (
        < div className=" d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
            <div className="w-100 h-100 d-flex justify-content-center align-items-center flex-column">
                <div className="m-5 d-flex justify-content-center align-items-center  flex-column gap-2">
                    <h2>Sign in</h2>
                    <p className="text-center">Please insert username and password</p>
                </div>
                <form className="d-flex  flex-column gap-4 container-sm" style={{ maxWidth: "475px" }} onSubmit={formik.handleSubmit}>
                    <div className="d-flex  flex-column">
                        <input
                            className={`border rounded   p-2  ${formik.errors.email && formik.touched.email && "error"}`}
                            type="email"
                            name="email"
                            placeholder="Username"
                            id="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.email && formik.touched.email && (
                            <p className=" text-danger">{formik.errors.email}</p>
                        )}
                    </div>

                    <div className="d-flex  flex-column">
                        <input
                            className={`border rounded  p-2 ${formik.errors.password && formik.touched.password && "error"}`}
                            type="password"
                            name="password"
                            placeholder="password"
                            id="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.password && formik.touched.password && (
                            <p className=" text-danger">{formik.errors.password}</p>
                        )}
                    </div>
                    <button type="submit" className="p-2 btn btn-danger" >Next</button>
                </form>
                <div className="d-flex flex-column justify-content-center align-items-center">
                    <span className="m-2"> <a href="/forgot-password">Forgot your password?</a></span>
                    <span className="text-center"> <a href="/signup" >Don't have an account?<br />Create account</a></span>

                </div>
            </div>

            <div style={{ width: "60%" }} className="h-100 d-lg-flex d-none">
                <img style={{ height: "100vh", width: "97%" }} src="/assets/images/iStock-942520110.png" alt="login" />
            </div>

        </div >
    );
}

export default Login;