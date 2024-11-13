

import CategoryAdd from '@/components/views/product/add/CategoryAdd.js';
import DiscountAdd from '@/components/views/product/add/DiscountAdd.js';
import ProductAdd from '@/components/views/product/add/ProductAdd.js';
import { useRouter } from 'next/router';
import React from 'react'

const Add=() => {
    const query=useRouter().query;
    const { type }=query;
    console.log(type);
    if (type===undefined) {
        return <div>Invalid Request</div>
    }
    return <>

        {type==="products"&&<ProductAdd />}
        {type==="category"&&<CategoryAdd type={type} />}
        {type==="discount"&&<DiscountAdd />}
    </>



}

export default Add;