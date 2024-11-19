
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

    const query = useRouter().query;
    useEffect(() => {
        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setOptions([
                    {
                        value: null,
                        label: 'Parent Category',
                    },
                    ...response?.categories.filter(category => {

                        if (query.id == category.id) {
                            formik.setFieldValue('title', category.title);
                        }
                        if (query.id == category.id) {
                            formik.setFieldValue('parentCategory', {
                                value: category.parent_id,
                                label: response.categories.find(cat => cat.id == category.parent_id).title,
                            });
                        }
                        return category.id != query.id;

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
    }, []);

    const formik = useFormik({
        initialValues: {
            title: '',
            parentCategory: {
                value: null,
                label: 'Parent Category',
            },
        },
        validationSchema: Yup.object({
            title: Yup.string().required('Category Name is required'),
            parentCategory: Yup.object().shape({
                value: Yup.number().nullable().optional(),
                label: Yup.string().nullable().optional(),
            }).optional(),
        }),
        onSubmit: values => {
            let payload = {
                title: values.title,
                parent_id: values?.parentCategory?.value,
            }
            if (query.id) {

                updateCategory({ id: query.id, ...payload }, (response, err) => {
                    if (response) {

                        Router.push('/product?tab=category')
                    } else {
                        console.log(err);
                    }
                });
            } else {
                addCategory(payload, (response, err) => {
                    if (response) {

                        Router.push('/product?tab=category')
                    } else {
                        console.log(err);
                    }
                })
            }

        }
    })

    return (
        <div className=''>
            <button className='btn btn-danger m-3' onClick={() => Router.push('/product?tab=category')}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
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
                            class={`form-control  p-2  ${formik.errors.parentCategory && formik.touched.parentCategory && "error"}`}
                            id="parentCategory"
                            placeholder="Parent Category"
                            defaultValue={
                                formik.values.parentCategory
                            }
                            value={
                                formik.values.parentCategory
                            }
                            onChange={(e) => {

                                formik.setFieldValue('parentCategory', e)
                            }}
                            options={options}
                        />
                    </div>
                </div>
                <div>
                    <button type="submit" className=" text-capitalize btn btn-danger p-2 px-5 " >{query.id ? "Edit" : "Add"} Category</button>
                </div>
            </form>

        </div>
    )
}

export default CategoryAdd