import { getCategories } from '@/components/actions';
import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'

const Category = ({ showProduct, setShowProduct }) => {
    const [categories, setCategories] = useState([]);
    const router = useRouter();
    const slug = router.query.slug;


    useEffect(() => {
        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setCategories(response?.categories);
            } else {
                console.log(err);
            }
        });
    }, []);
    return (<>
        {categories?.map((cat, index) => {
            return (
                <div key={index}
                    onClick={() => { Router.replace(`/logistics/menu?slug=${cat.slug}`); setShowProduct(true); }}
                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${cat.slug === slug && "active"}`} >
                    {cat.title}
                </div>
            )
        })

        }
    </>
    )
}
export default Category;