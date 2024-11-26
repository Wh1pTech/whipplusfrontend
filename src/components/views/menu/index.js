

import { getCategories } from '@/components/actions';
import Order from '@/components/commons/Order';
import React, { useEffect, useState } from 'react'

const Menu = () => {
    const [activeCategory, setActiveCategory] = useState(null);
    const [categories, setCategories] = useState([]);


    useEffect(() => {
        getCategories({ perPage: 10000, page: 1 }, (response, err) => {
            if (response) {
                setCategories(response?.categories);
            } else {
                console.log(err);
            }
        });
    }, []);

    return (
        <div className=' d-flex flex-row flex-wrap'>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3'>
                    {categories?.map((el, index) => {
                        return (
                            <div key={index} onClick={() => {
                                setActiveCategory(el);
                                Router
                            }} className={` bg-theme  p-3 rounded  ${activeCategory?.id == el?.id ? "border border-danger" : ""} `} style={{ height: "191px", width: "273px", background: activeCategory?.id == el?.id ? "#FFD6DF" : "#ffff", cursor: "pointer" }}>
                                {el.title}
                            </div>
                        )
                    })

                    }
                </div>
            </div>
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                <Order />
            </div>
        </div>
    )
}

export default Menu