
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
        < div className="flex justify-content align-items border border-black  h-[100vh] w-[100vw]">
            <div>
                <h2>Forgot Password?</h2>
                <div>
                    <form onSubmit={formik.handleSubmit}>
                        <label htmlFor="email">Email</label>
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

                        <button type="submit">Submit</button>
                    </form>

                </div>
            </div>

        </div>
    );
}

export default ForgotPassword;