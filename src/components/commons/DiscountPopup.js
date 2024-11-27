import React,{ useState } from 'react'

const DiscountPopup=({
  setOpen
}) => {
  const [loading,setLoading]=useState(false);
  return (
    <div className='d-flex justify-content-center align-items-center position-absolute bg-gray  top-0 left-0 discountPopupContainer' >
      <div className='discountPopup p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
        <div className=' col-10 d-flex flex-column  justify-content-center align-items-center gap-5'>
          <h2 className='text-center'>Please Select Discount Menu or Enter<br />Discount Code</h2>
          <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-center' >
            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>
            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>

            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>

            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>
            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>
            <div className=' bg-light col-3 p-3 d-flex justify-content-center align-items-center rounded'>
              Membership
            </div>


          </div>
          <div className='bg-light col-3 py-4 d-flex justify-content-center align-items-center'>
            55YURR865
          </div>
        </div>

        <div className=' col-3 d-flex  justify-content-between'>
          <button className='btn btn-light  px-5' onClick={() => setOpen(false)}>Cancel</button>
          <button className='btn btn-light  px-5' disabled={loading} onClick={() => setOpen(false)}>Update</button>
        </div>

      </div>
    </div>
  )
}

export default DiscountPopup