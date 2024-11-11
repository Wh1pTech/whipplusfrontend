
import { useFormik } from "formik";
import * as yup from "yup";
import ButtonPrimary from "../buttons/ButtonPrimary";

const schema=yup.object().shape({
    email: yup.string().email().required(),
    name: yup.string().required(),
    password: yup.string().min(8).required(),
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
        < div className=" d-flex  align-items-center justify-content-lg-between justify-content-center  rounded ">
            <div className="w-100 h-100 d-flex justify-content-center align-items-center flex-column">
                <div className="m-5 d-flex justify-content-center align-items-center  flex-column gap-2">
                    <h2>Sign Up</h2>
                    <p className="text-center">Please insert username and password</p>
                </div>
                <form className="d-flex  flex-column gap-4 w-lg-100 w-50" onSubmit={formik.handleSubmit}>
                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="email">Email</label>
                        <input
                            className={`border rounded p-2  ${formik.errors.email&&formik.touched.email&&"border-error"}`}
                            type="email"
                            name="email"
                            placeholder="Username"
                            id="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.email&&formik.touched.email&&(
                            <p className=" text-danger">{formik.errors.email}</p>
                        )}
                    </div>

                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="password">Name</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.name&&formik.touched.name&&"border-error" }`}
                            type="text"
                            name="name"
                            placeholder="name"  
                            id="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.name&&formik.touched.name&&(
                            <p className=" text-danger">{formik.errors.name}</p>
                        )}
                    </div>


                    <div className="d-flex  flex-column gap-2">
                        <label htmlFor="password">Password</label>
                        <input
                            className={`border rounded  p-2 ${formik.errors.password&&formik.touched.password&&"border-error" }`}
                            type="password"
                            name="password"
                            placeholder="password"
                            id="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.password&&formik.touched.password&&(
                            <p className=" text-danger">{formik.errors.password}</p>
                        )}
                    </div>
                    <div className="d-flex gap-2 justify-content-center align-items-center lh-1">
                        <input type="checkbox" name="emailCheckbox" id="emailCheckbox" />
                        <p>Get emails from Whip about product updates, <br/>industry, news, and events. You can unsubscribe at any time. Privacy Policy. </p>
                    </div>
                    <ButtonPrimary type="submit" text="Next" className="p-2" />
                </form>
                <div className="d-flex flex-column justify-content-center align-items-center">
                    <span className="m-2"> <a >Forgot your password?</a></span>
                    <span className=""> <a >Don't have an account?</a></span>
                    <span><a>Create account</a></span></div>
            </div>

            <div style={{ width: "60%" }} className="h-100 d-lg-flex d-none">
                <img style={{ height: "100vh",width: "97%" }} src="/assets/images/iStock-942520110.png" alt="login" />
            </div>

        </div>
    );
}

export default Signup;