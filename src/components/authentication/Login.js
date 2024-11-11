
import { useFormik } from "formik";
import Image from "next/image";
import { useFormik } from "formik";
import * as yup from "yup";

const schema = yup.object().shape({
    email: yup.string().email().required(),
    password: yup.string().min(8).required(),
});


function Login() {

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
        < div className=" bg-white flex justify-content align-items border border-black  h-[100vh] w-[100vw]">
            <div>
                <p>Sign In</p>
                <p>Please insert username and password</p>

                <form onSubmit={formik.handleSubmit}>
                    <div className="flex flex-col ">
                        <input
                            type="email"
                            name="email"
                            id="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.email && formik.touched.email && (
                            <p>{formik.errors.email}</p>
                        )}

                        <input
                            type="password"
                            name="password"
                            id="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                        />
                        {formik.errors.password && formik.touched.password && (
                            <p>{formik.errors.password}</p>
                        )}
                        <button type="submit">Submit</button>
                    </div>

                </form>


            </div >

        </div >
    );
}

export default Login;