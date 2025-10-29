import React, { useEffect, useState } from 'react'
import { applyDiscount, getDiscounts } from '../actions';
import { toast } from 'react-toastify';
const DiscountProductPopup = ({ setShowDiscountModal, discountData, addToCart, slug }) => {
  const [loading, setLoading] = useState(false);
  const [selectedDiscount, setSelectedDiscount] = useState(discountData?.[0]?.id);

  const handleClickUpdate = (id) => {
    if (id) {
      setSelectedDiscount(id);
    }
    setShowDiscountModal(false);
    addToCart(id, slug, selectedDiscount);
  }

  return (
    <>
      <div className="modal-backdrop fade show" onClick={() => setShowDiscountModal(false)}></div>
      <div className="modal modal-lg fade show" id="discountModal" data-bs-backdrop="true" data-bs-keyboard="true" tabIndex="-1" aria-labelledby="discountModalLabel" style={{ display: 'block' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-body">
              <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
                <div className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-5'>
                  <h2 className='text-center'>Select Discount</h2>
                  <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-start' >
                    {
                      discountData?.map((discount, index) => {
                        return (
                          <div onClick={() => setSelectedDiscount(discount?.id)} key={index} className={`cursor-pointer rounded ${selectedDiscount == discount?.id ? "bg-primary" : "bg-light"} col-3 py-4 d-flex justify-content-center align-items-center`}>
                            {discount?.discount_name}
                          </div>
                        )
                      })
                    }

                    <div onClick={() => setSelectedDiscount(0)} className={`cursor-pointer rounded ${selectedDiscount == '' ? "bg-primary" : "bg-light"} col-3 py-4 d-flex justify-content-center align-items-center`}>
                      Without Discount
                    </div>
                  </div>
                  {/* {selectedDiscount.length > 0 && <div className='bg-light col-3 py-4 d-flex justify-content-center align-items-center rounded'>
                  {discountData?.find(discount => discount?.id == selectedDiscount)?.discount_name}
                </div>} */}
                </div>

                <div className=' d-flex gap-3 justify-content-between'>
                  <button id="closeDiscountModal" disabled={loading} onClick={() => setShowDiscountModal(false)} type="button" className="btn btn-light px-5">Cancel</button>
                  <button className='btn btn-primary px-5' disabled={loading} onClick={() => handleClickUpdate(selectedDiscount)}>Update</button>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default DiscountProductPopup