
import { addCategory } from '@/components/actions/CategoryActions'
import { useFormik } from 'formik'
import  Router  from 'next/router'
import React from 'react'
import * as Yup from 'yup'


const CategoryAdd=({ type }) => {
    const formik=useFormik({
        initialValues: {
            title: ''
        },
        validationSchema: Yup.object({
            title: Yup.string().required('Category Name is required')
        }),
        onSubmit: values => {
            addCategory(values,(response,err) => {
                if (response) {
                    console.log(response);
                    Router.push('/product')
                } else {
                    console.log(err);
                }
            }
            )
            console.log(values)
        }
    })

    return (
        <form className='container-sm d-flex flex-column gap-3' onSubmit={formik.handleSubmit}>
            <div className='d-flex flex-column justify-content-center align-items-start'>
                <label>Category Name</label>
                <div>
                    <input
                        className={`border rounded p-2 `}
                        type="text"
                        name="title"
                        placeholder='Category Name'
                        id="title"
                        style={{ width: "303px" }}
                        onChange={formik.handleChange}
                        value={formik.values.title}
                    />
                    {formik.errors.title&&formik.touched.title&&(
                        <span className=" text-danger">{formik.errors
                            .title}</span>
                    )}
                </div>
            </div>
            <div>
                <button type="submit" className=" text-capitalize btn btn-danger p-2 px-5" >Add {type}</button>
            </div>
        </form>

    )
}

export default CategoryAdd