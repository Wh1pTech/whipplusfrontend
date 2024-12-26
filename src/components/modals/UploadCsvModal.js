import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useFormik } from "formik";
import * as yup from "yup";
import { AddPostCodesAction } from "../actions/DocumentActions";

const schema = yup.object().shape({
    // name: yup.string().required('Business name is a required field'),
    file: yup.mixed().required('File is required').test("fileSize", "The file is too large", (value) => {
        if (!value.length) return true // attachment is optional
        return value[0].size <= 2000000
    }),


});

const UploadCsvModal = ({ updatePostCode }) => {
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const fileInputRef = useRef(null);
    const [filename, setFilename] = useState('');

    const formik = useFormik({
        initialValues: {
            file: '',
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = values;
            actions.setSubmitting(true);
            AddPostCodesAction(payload.file, (response, err) => {
                if (response) {
                    updatePostCode();
                    document.getElementById('closeZipcodeModal').click();
                    actions.setSubmitting(false);
                } else {
                    console.log(err);
                }
            });
            setTimeout(() => {
                actions.setSubmitting(false);
            }, 5000);


        }
    });

    const handleDivClick = () => {
        fileInputRef.current.click();
    };
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFilename(file.name);
            formik.setFieldValue('file', file);

        }
    };

    console.log("*****file", formik.values);

    return (
        <div className="modal fade modal-lg" id="uploadCsvModal" tabIndex="-1" aria-labelledby="uploadCsvModalLabel" >
            <div className="modal-dialog ">
                <form onSubmit={formik.handleSubmit}>
                    <div className="modal-content p-3  text-center">
                        <div className="modal-body mb-3 px-5">
                            <p className="fs-4">Upload Postcode Csv</p>
                            <div className="d-flex flex-column gap-0 row-gap-2">

                                <div className="mb-3 row align-items-center">
                                    <label htmlFor="file" className="col-sm-4 col-form-label ">Upload Csv File</label>
                                    <div className="col-sm-6">
                                        <input className="d-none" type="file" accept=".csv,application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" ref={fileInputRef} onChange={handleFileChange} />
                                        <div className="d-flex flex-row column-gap-3">
                                            <div className="text-center image-input rounded border border-1">
                                                <div className="cursor-pointer" onClick={handleDivClick} >
                                                    <div className="upload-font"><i className="bi bi-cloud-upload"></i></div>
                                                    <p className="mb-0 fs-14">
                                                        <span className="fw-semibold text-primary cursor-pointer">Click to upload </span>
                                                        or drag and drop </p>
                                                    <span className="fs-12">
                                                        CSV,XLSX or XLS
                                                    </span>
                                                </div>
                                            </div>

                                        </div>
                                        {filename && <p className="text-start text-primary">{filename}</p>}
                                        {formik.errors.file && formik.touched.file && (
                                            <p className=" text-danger">{formik.errors.file}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className=" d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                            <button type="button" id="closeZipcodeModal" className="btn btn-light bg-white px-5 py-3 border  border-light-subtle" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-5 py-3" >{formik.isSubmitting ? "Uploading..." : "Upload"}</button>
                        </div>
                    </div>
                </form>
            </div>
        </div >
    )
}
export default UploadCsvModal;