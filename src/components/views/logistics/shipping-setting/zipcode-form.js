import React from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { deletePostCodeAction, updatePostCodesAction } from "@/components/actions/DocumentActions";
import Select from "react-select";
import { locationsOption } from "@/components/constants/AppConstant";
import { confirmAlert } from "react-confirm-alert";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const schema = yup.object().shape({
    region: yup.string().required('Name is a required field'),
    zipcode: yup.string().required('PostCode is required')
});


const ZipCodeForm = ({ code, updatePostCode }) => {

    const formik = useFormik({
        initialValues: {
            id: code.id,
            zipcode: code.zipcode || "",
            region: code.region || ""
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = {
                zipcode: values.zipcode,
                region: values.region
            };
            let id = values.id;
            actions.setSubmitting(true);
            updatePostCodesAction(id, payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                } else {
                    console.log(err);
                    actions.setSubmitting(false);
                }
            });

        }
    });


    const deletePostCode = (id) => {
        confirmAlert({
            title: 'Postcode',
            message: 'Are you sure. You want to delete this postcode.',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () =>
                        deletePostCodeAction(id, (response, err) => {
                            if (response) {
                                updatePostCode();
                            } else {
                                console.log(err);
                            }
                        })
                },
                {
                    label: 'No',
                    onClick: () => { }
                }
            ]
        });
    }

    return (
        <div className="col-md-3">
            <form onSubmit={formik.handleSubmit}>
                <div className=" d-flex gap-2">
                    <div>
                        <div className="mb-2">
                            <Select
                                type="text"
                                styles={customStyles}
                                name="region"
                                className={`${formik.errors.region && formik.touched.region && "error"}`}
                                id="region"
                                placeholder="Select  name"
                                value={locationsOption.find(option => option.value === formik.values.region)}
                                onChange={(e) => {
                                    formik.setFieldValue('region', e.value)
                                }}
                                options={locationsOption}
                            />
                        </div>
                        <div className="mb-5">
                            <input type="text" name="zipcode" value={formik.values.zipcode} id="zipcode" className='form-control p-2 ' onChange={formik.handleChange} />
                        </div>

                    </div>
                    <i type="button" onClick={formik.handleSubmit} className="bi text-success  bi-check-square-fill fs-3 my-auto"></i>
                    <i type="button" className="bi text-primary   bi-trash3-fill fs-3 my-auto" onClick={() => deletePostCode(code.id)}></i>
                </div>
            </form >

        </div>
    )
}
export default ZipCodeForm;