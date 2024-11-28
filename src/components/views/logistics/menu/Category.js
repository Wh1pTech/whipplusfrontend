import { getCategories } from '@/components/actions';
import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'

const Category = ({ showProduct, setShowProduct }) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const slug = router.query.slug;


    useEffect(() => {
        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setCategories(response?.categories);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }, []);
    return (
        <> {!loading ? <div className='w-100 text-center'>
            <div class="spinner-border text-danger" role="status">
                <span class="visually-hidden">Loading...</span>
            </div></div> :
            <>{categories?.map((cat, index) => {
                return (
                    <div key={index}
                        onClick={() => { Router.replace(`/logistics/menu?slug=${cat.slug}`); setShowProduct(true); }}
                        className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${cat.slug === slug && "active"}`} >
                        {cat.title}
                    </div>
                )
            })
            }</>}
        </>
    )
}
export default Category;