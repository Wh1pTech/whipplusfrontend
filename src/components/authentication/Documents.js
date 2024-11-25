import axios from '../api/axios'
import { useFormik } from "formik";
import * as yup from "yup";
import { uploadDocument } from '../actions/DocumentActions';

const schema=yup.object().shape({
    ssm: yup.mixed().required("SSM Document is required"),
    document2: yup.mixed().required("Document 2 is required"),
    document3: yup.mixed().required("Document 3 is required"),
    document4: yup.mixed().required("Document 4 is required"),
});



function Documents({
    setStepState,
}) {
    const formik=useFormik(
        {
            initialValues: {
                ssm: null,
                document2: null,
                document3: null,
                document4: null,
            },
            validationSchema: schema,
            onSubmit: async (values) => {
                try {
                    const doc1=uploadDocument("ssm",values.ssm,"others");
                    const doc2=uploadDocument("document2",values.document2,"others");
                    const doc3=uploadDocument("document3",values.document3,"others");
                    const doc4=uploadDocument("document4",values.document3,"others")
                    await Promise.all([doc1,doc2,doc3,doc4]);
                    await axios.post("/admin/stepsUpdate",{ steps: "5" });
                    setStepState(5)
                    formik.setSubmitting(false);
                } catch (err) {
                    console.log(err);
                    formik.setSubmitting(false);
                }
            },
        }
    )
    const handleFileChange=(e) => {
        const { name,files }=e.target;
        if (files&&files[0]) {
            console.log('Selected file:',files[0]);
            formik.setFieldValue(name,files[0]);
        }
    };

    return (
        <div className="mt-5 d-flex flex-column  justify-content-end align-items-center">
            <h1>Documents</h1>
            <form className="mt-3 container-sm col-sm-12 col-lg-6  d-flex  flex-wrap  justify-content-between" onSubmit={formik.handleSubmit}>

                <div className="mt-4 d-flex justify-content- align-items-center flex-wrap" style={{ width: "450px" }} >
                    <label style={{ width: "137px" }} htmlFor="ssm">SSM Document</label>
                    <div>
                        <input
                            hidden
                            type="file"
                            name="ssm"
                            id="ssm"
                            style={{ width: "303px" }}
                            onChange={handleFileChange}
                        />
                        <label htmlFor="ssm" className="border rounded p-2 " >
                            <i className="bi bi-upload  mx-2"></i>
                        </label>
                        <span className='m-1 .text-truncate'>{formik.values?.ssm?.name}</span>

                        {formik.errors.ssm&&formik.touched.ssm&&(
                            <p className=" text-danger">{formik.errors.ssm}</p>
                        )}
                    </div>
                </div>

                <div className="mt-4 d-flex justify-content- align-items-center flex-wrap" style={{ width: "450px" }} >
                    <label style={{ width: "137px" }} htmlFor="document2">Document 2</label>
                    <div>
                        <input

                            type="file"
                            name="document2"
                            id="document2"
                            style={{ width: "303px" }}
                            hidden
                            onChange={handleFileChange}
                        />
                        <label htmlFor="document2" className="border rounded p-2 " >
                            <i className="bi bi-upload  mx-2"></i>
                        </label>
                        <span className='m-1 text-truncate' style={{ maxWidth: "10px",display: "inline-block" }}>sdajdhajshddsfdsfdsfsadasdasdasdsadasdasdsadasdkasjdhkahdjk</span>
                        {formik.errors.document2&&formik.touched.document2&&(
                            <p className=" text-danger">{formik.errors.document2}</p>
                        )}
                    </div>
                </div>
                <div className="mt-4 d-flex justify-content- align-items-center flex-wrap" style={{ width: "450px" }} >
                    <label style={{ width: "137px" }} htmlFor="document3">Document 3</label>
                    <div>
                        <input
                            hidden
                            type="file"
                            name="document3"
                            id="document3"
                            style={{ width: "303px" }}
                            onChange={handleFileChange}
                        />
                        <label htmlFor="document3" className="border rounded p-2 " >
                            <i className="bi bi-upload  mx-2"></i>
                        </label>
                        <span className='m-1'>{formik.values?.document3?.name}</span>
                        {formik.errors.document3&&formik.touched.document3&&(
                            <p className=" text-danger">{formik.errors.document3}</p>
                        )}
                    </div>
                </div>
                <div className="mt-4 d-flex justify-content- align-items-center flex-wrap" style={{ width: "450px" }} >
                    <label style={{ width: "137px" }} htmlFor="document4">Document 4</label>
                    <div>
                        <input
                            hidden
                            type="file"
                            name="document4"
                            id="document4"
                            style={{ width: "303px" }}

                            onChange={handleFileChange}
                        />
                        <label htmlFor="document4" className="border rounded p-2 " >
                            <i className="bi bi-upload  mx-2"></i>
                        </label>
                        <span className='m-1'>{formik.values?.document4?.name}</span>
                        {formik.errors.document4&&formik.touched.document4&&(
                            <p className=" text-danger">{formik.errors.document4}</p>
                        )}
                    </div>
                </div>

                <div className="w-100 d-flex justify-content-end mt-3">
                    <button disabled={formik.isSubmitting} type="submit" className="btn btn-danger p-2 px-5" >
                        <span>{formik.isSubmitting? 'loading...':'Next'}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Documents;  