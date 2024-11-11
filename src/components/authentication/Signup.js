
import { useFormik } from "formik";
import * as yup from "yup";
import ButtonPrimary from "../buttons/ButtonPrimary";

const schema=yup.object().shape({
    email: yup.string().email().required("Email is required"),
    name: yup.string().required("Name is required"),
    password: yup.string().min(8).email().required("Password is required"),
});


function Signup() {

    const formik=useFormik({
        initialValues: {
            email: "",
            password: "",
            name: "",
        },
        validationSchema: schema,
        onSubmit: (values) => {
            console.log(values);
        }
    });

    return (
        < div className="d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
            <div className="w-100 h-100 d-flex justify-content-center align-items-center flex-column">
                <div className="d-flex justify-content-center align-items-center  flex-column gap-2">
                    <h2>Sign Up</h2>
                </div>
                <form className="d-flex  flex-column gap-3  container-sm" style={{maxWidth:"475px"}}  onSubmit={formik.handleSubmit}>
                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="email">Email</label>
                        <input
                            className={`border rounded p-2  ${formik.errors.email&&formik.touched.email&&"error"}`}
                            type="email"
                            name="email"
                            placeholder="Username"
                            id="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.email&&formik.touched.email&&(
                            <span className=" text-danger">{formik.errors.email}</span>
                        )}
                    </div>

                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="password">Name</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.name&&formik.touched.name&&"error"}`}
                            type="text"
                            name="Name"
                            placeholder="name"
                            id="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.name&&formik.touched.name&&(
                            <span className=" text-danger">{formik.errors.name}</span>
                        )}
                    </div>


                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="password">Password</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.password&&formik.touched.password&&"error"}`}
                            type="password"
                            name="password"
                            placeholder="password"
                            id="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.password&&formik.touched.password&&(
                            <span className=" text-danger">{formik.errors.password}</span>
                        )}
                    </div>
                    <div className="d-flex gap-2 justify-content-center align-items-start">
                        <input type="checkbox" name="emailCheckbox" id="emailCheckbox" className="mt-1" />
                        <span className="lh-1">Get emails from Whip about product updates, industry, news, and events. You can unsubscribe at any time. Privacy Policy. </span>
                    </div>
                    <ButtonPrimary type="submit" text="Next" className="p-2" />
                </form>
                <div className="d-flex flex-column justify-content-center align-items-center">
                    <span className="m-2"> <a >Forgot your password?</a></span>
                    <span className=""> <a >Don't have an account?</a></span>
                    <span><a>Create account</a></span></div>
            </div>

            <div style={{ width: "65%" }} className="h-100 d-lg-flex d-none">
                <img style={{ height: "100vh",width: "100%" }} src="/assets/images/iStock-942520110.png" alt="login" />
            </div>

        </div>
    );
}

export default Signup;