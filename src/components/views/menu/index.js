

import { getCategories } from '@/components/actions';
import Order from '@/components/commons/Order';
import React,{ useEffect,useState } from 'react'

const Menu=() => {
    const [activeCategory,setActiveCategory]=useState(null);
    const [categories,setCategories]=useState([]);


    useEffect(() => {
        getCategories({ perPage: 10000,page: 1 },(response,err) => {
            if (response) {
                setCategories(response?.categories);
            } else {
                console.log(err);
            }
        });
    },[]);

    return (
        <div className=' p-3 d-flex flex-wrap gap-3'>
            {categories?.map((el,index) => {
                return (
                    <div key={index} onClick={() => {
                        setActiveCategory(el);
                        Router
                    }} className={` d-flex justify-content-start align-items-end p-3 rounded  ${activeCategory?.id==el?.id? "border border-danger":""} `} style={{ height: "191px",width: "273px",background: activeCategory?.id==el?.id? "#FFD6DF":"#ffff",cursor: "pointer" }}>
                        {el.title}
                    </div>
                )
            })

            }
            <Order />
        </div>
    )
}

export default Menu