import { getCategories } from '@/components/actions';
import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'

const Category = ({ showProduct, setShowProduct }) => {
    const [categories, setCategories] = useState([]);
    const router = useRouter();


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
                <div key={index} onClick={() => { Router.replace(`/logistics/menu?slug=${cat.slug}`); setShowProduct(true); }} className={` bg-theme  p-3 rounded category-box `} >
                    {cat.title}
                </div>
            )
        })

        }
    </>
    )
}
export default Category;