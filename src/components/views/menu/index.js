import Order from '@/components/commons/Order';
import Router,{ useRouter } from 'next/router';
import React,{ useEffect,useState } from 'react'
import Category from './Category';
import Product from './Product';
import DiscountPopup from '@/components/commons/DiscountPopup';
import AddCustomer from '@/components/commons/AddCustomer';

const Menu=() => {
    const router=useRouter();
    const [showProduct,setShowProduct]=useState(false);
    let slug=router.query.slug;



    useEffect(() => {
        if (slug) {
            setShowProduct(true);
        }
    },[slug]);




    return (
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    {!showProduct&&<Category showProduct={showProduct} setShowProduct={(data) => setShowProduct(data)} />}
                    {showProduct&&<Product showProduct={showProduct} setShowProduct={(data) => setShowProduct(data)} />}
                </div>
            </div>
            <DiscountPopup  />
            <AddCustomer  />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                <Order  />
            </div>
        </div>
    )
}

export default Menu