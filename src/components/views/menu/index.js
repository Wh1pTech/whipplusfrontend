import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import Category from './Category';

const Menu = () => {
    const router = useRouter();
    let slug = router.query.slug;
    const [showProduct, setShowProduct] = useState(false);


    useEffect(() => {
        if (slug) {
            setShowProduct(true);
        }
    }, [slug]);




    return (
        <div className=' d-flex flex-row flex-wrap'>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3'>
                    {!showProduct && <Category showProduct={showProduct} setShowProduct={(data) => setShowProduct(data)} />}
                    {showProduct && <>products</>}
                </div>
            </div>
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                <Order />
            </div>
        </div>
    )
}

export default Menu