
import { addCategory, getCategories, updateCategory } from '@/components/actions/CategoryActions'
import { useFormik } from 'formik'
import Router, { useRouter } from 'next/router'
import React, { use, useEffect, useState } from 'react'
import * as Yup from 'yup'
import Select from "react-select";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

const CategoryAdd = () => {
    const [options, setOptions] = useState([]);
    const router = useRouter();
    const query = router.query;
    const pathName = router.asPath;
    const token = localStorage.getItem('auth_token');
    useEffect(() => {
        if (token) {
            getCategories({ perPage: 10000, page: 1 }, (response, err) => {
                if (response) {

                    setOptions([

                        ...response?.categories.filter(category => {
                            if (query.id == category.id) {
                                formik.setFieldValue('title', category.title);
                                formik.setFieldValue('is_upsell', category.is_upsell);
                                formik.setFieldValue('is_rts', category.is_rts);
                                if (category.parent_id) {
                                    formik.setFieldValue('parentCategory', {
                                        value: category.parent_id,
                                        label: response.categories.find(cat => cat?.id == category?.parent_id)?.title,
                                    });
                                }
                            }
                            if (query.id) {
                                return category.id != query.id && query.id != category.parent_id;
                            }
                            return category.id != query.id

                        }).map(category => {

                            return {
                                value: category.id,
                                label: category.title,
                            }
                        }
                        )
                    ]);


                } else {
                    console.log(err);
                }
            });
        }
    }, [token]);

    const formik = useFormik({
        initialValues: {
            title: '',
            parentCategory: null,
            is_upsell: 0,
            is_rts: 0,
        },
        validationSchema: Yup.object({
            title: Yup.string().required('Category Name is required'),
        }),

        onSubmit: values => {
            let payload = {
                title: values.title,
                parent_id: values?.parentCategory?.value,
                is_upsell: values.is_upsell || 0,
                is_rts: values.is_rts || 0,
            }
            if (query.id) {
                updateCategory({ id: query.id, ...payload }, (response, err) => {
                    if (response) {

                        redirectUrl();
                        formik.setSubmitting(false);
                    } else {
                        formik.setSubmitting(false);
                        console.log(err);
                    }
                });
            } else {
                addCategory(payload, (response, err) => {
                    if (response) {

                        redirectUrl();
                        formik.setSubmitting(false);
                    } else {
                        formik.setSubmitting(false);
                        console.log(err);
                    }
                })
            }

        }
    })
    const redirectUrl = () => {
        if (pathName.match('/logistics')) {
            Router.push('/logistics/product?tab=category')
        } else {
            Router.push('/product?tab=category')
        }
    };
    return (
        <div className=''>
            <button className='btn btn-danger m-3' onClick={() => redirectUrl()}>
                <i className="bi bi-arrow-left mx-1"></i>Back</button>
            <form className='container-sm d-flex flex-column gap-3 ' onSubmit={formik.handleSubmit}>
                <div className='d-flex flex-column justify-content-center align-items-start '>
                    <label>Category Name</label>
                    <div className='mt-2 '>
                        <input
                            className={`border rounded p-2 form-control`}
                            type="text"
                            name="title"
                            placeholder='Category Name'
                            id="title"
                            style={{ width: "303px" }}
                            onChange={formik.handleChange}
                            value={formik.values.title}
                        />


                        {formik.errors.title && formik.touched.title && (
                            <span className=" text-danger">{formik.errors
                                .title}</span>
                        )}
                    </div>

                </div >
                <div className='d-flex flex-column justify-content-center align-items-start  '>
                    <label htmlFor="parentCategory">Parent Category</label>
                    <div className="col-sm-3 mt-2">
                        <Select
                            type="text"
                            styles={customStyles}
                            name="parentCategory"
                            className={`form-control  p-2  ${formik.errors.parentCategory && formik.touched.parentCategory && "error"}`}
                            id="parentCategory"
                            placeholder="Parent Category"
                            value={
                                formik.values.parentCategory
                            }
                            onChange={(e) => {
                                formik.setFieldValue('parentCategory', e)
                            }}
                            options={options}
                        />
                        {formik.errors.parentCategory && formik.touched.parentCategory && (
                            <p className="text-danger">{formik.errors.parentCategory}</p>
                        )}
                    </div>
                </div>
                <div className='d-flex flex-row gap-2  align-items-center '>
                    <label className='col-form-label fs-16'>Is Upsell</label>
                    <div className=' form-check form-switch'>
                        <input
                            className="form-check-input"
                            type="checkbox"
                            name="is_upsell"
                            id="is_upsell"
                            onChange={(e) => {
                                formik.setFieldValue('is_upsell', e.target.checked ? 1 : 0)
                            }}
                            value={formik.values.is_upsell}
                            checked={formik.values.is_upsell}
                        />


                        {formik.errors.is_upsell && formik.touched.is_upsell && (
                            <span className=" text-danger">{formik.errors.is_upsell}</span>
                        )}
                    </div>

                </div >
                <div className='d-flex flex-row gap-2  align-items-center '>
                    <label className='col-form-label fs-16'>Is Rts</label>
                    <div className=' form-check form-switch'>
                        <input
                            className="form-check-input"
                            type="checkbox"
                            name="is_rts"
                            id="is_rts"
                            onChange={(e) => {
                                formik.setFieldValue('is_rts', e.target.checked ? 1 : 0)
                            }}
                            value={formik.values.is_rts}
                            checked={formik.values.is_rts}
                        />


                        {formik.errors.is_rts && formik.touched.is_rts && (
                            <span className=" text-danger">{formik.errors.is_rts}</span>
                        )}
                    </div>

                </div >
                <div>
                    <button disabled={formik.isSubmitting} type="submit" className=" text-capitalize btn btn-danger p-2 px-5 " >
                        <span>{formik.isSubmitting ? 'loading...' : query.id ? "Edit Category" : "Add Category"}</span>
                    </button>
                </div>
            </form>

        </div>
    )
}

export default CategoryAdd