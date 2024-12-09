import Order from '@/components/commons/Order';
import Router, { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react'
import DiscountPopup from '@/components/commons/DiscountPopup';
import AddCustomer from '@/components/commons/AddCustomer';
import { getCategories } from '@/components/actions';


const Menu = () => {
    const router = useRouter();
    let slug = router.query.slug;
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentCustomer, setCurrentCustomer] = useState(null);
    const [checkoutData, setCheckoutData] = useState([]);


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
        <div className=' d-flex flex-row flex-wrap '>
            <div className='pt-4 col-md-8 col-sm-6 col-12'>
                <div className='d-flex flex-row flex-wrap gap-3 mb-4'>
                    {loading ? <div className='w-100 text-center'>
                        <div className="spinner-border text-danger" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div></div> :
                        <>{categories?.map((cat, index) => {
                            return (
                                <div key={index}
                                    onClick={() => Router.replace(`/logistics/menu/${cat.slug}`)}
                                    className={` bg-theme  p-3 rounded align-content-end fs-22 category-box ${cat.slug === slug && "active"}`} >
                                    {cat.title}
                                </div>
                            )
                        })
                        }</>}
                </div>
            </div>
            <DiscountPopup />
            <AddCustomer currentCustomer={currentCustomer} setCurrentCustomer={(data) => setCurrentCustomer(data)} />
            <div className='bg-theme p-3 col-md-4 col-sm-6 col-12'>
                <Order currentCustomer={currentCustomer} setCheckoutData={(data) => setCheckoutData(data)} />
            </div>
        </div >
    )
}

export default Menu