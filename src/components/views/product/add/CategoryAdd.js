
import { addCategory,getCategories,getCategory } from '@/components/actions/CategoryActions'
import { useFormik } from 'formik'
import Router,{ useRouter } from 'next/router'
import React,{ use,useEffect,useState } from 'react'
import * as Yup from 'yup'


const CategoryAdd=({ type }) => {
    const [categories,setCategories]=useState([]);
    const query=useRouter().query;
    useEffect(() => {
        getCategories({},(response,err) => {
            if (response) {
                setCategories(response?.categories);
                formik.setFieldValue('parentCategory',{
                    id: query.parent_id||null,
                    title: response?.categories.find(category => category.id==query.parent_id)?.title||'',
                });
            } else {
                console.log(err);
            }
        });
    },[]);

    const formik=useFormik({
        initialValues: {
            title: query.title||'',
            parentCategory: {
                id: query.parent_id||null,
                title: '',
            },
        },
        validationSchema: Yup.object({
            title: Yup.string().required('Category Name is required'),
            parentCategory: Yup.string().required('Parent Category is required')
        }),
        onSubmit: values => {
            console.log(values);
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
                <div>
                    <label htmlFor="parentCategory">Parent Category</label>
                    <select
                        className={`border rounded p-2 `}
                        name="parentCategory"
                        id="parentCategory"
                        style={{ width: "303px" }}
                        onChange={formik.handleChange}
                        value={formik.values.parentCategory}
                    >
                        <option value={null}>Select Parent Category</option>
                        {categories.map((category,index) => (
                            <option key={index} value={category.id}>{category.title}</option>
                        ))}

                    </select>
                </div>
            </div>
            <div>
                <button type="submit" className=" text-capitalize btn btn-danger p-2 px-5" >Add {type}</button>
            </div>
        </form>

    )
}

export default CategoryAdd