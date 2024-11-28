import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'

const Menu = () => {
    const router = useRouter();
    const pathName = router.asPath;
    const categorySlug = router.query.category;


    return (
        <div className=''>
            <div className='d-flex flex-row column-gap-2'>
                <button className='btn btn-danger m-3 ' onClick={() => Router.push(`/logistics/menu/${categorySlug}`)}> <i className="bi bi-arrow-left mx-1"></i>Back</button>
                <p className='my-auto fs-18 fw-semibold'>New Order</p>
            </div>
        </div>
    )
}

export default Menu