import dynamic from 'next/dynamic'
import React from 'react'

const Menu = dynamic(() => import('@/components/views/logistics/menu/order-detail/index'), { ssr: false });


const MenuPage = () => {
    return (
        <div className=" py-3">
            <Menu />
        </div>
    )
}

export default MenuPage