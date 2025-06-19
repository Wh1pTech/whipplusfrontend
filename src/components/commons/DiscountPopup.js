import React, { useEffect, useState } from 'react'
import { applyDiscount, getDiscounts } from '../actions';
import { toast } from 'react-toastify';
const DiscountPopup = ({ setShowDiscountModal, setUpdateCart }) => {
  const [loading, setLoading] = useState(false);
  const [discounts, setDiscounts] = useState([]);
  const [selectedDiscount, setSelectedDiscount] = useState('');
  const token = localStorage.getItem('auth_token') || "";

  function handleClickUpdate() {
    if (selectedDiscount.length === 0) {
      toast.error('Please select a discount', {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
      });
      return;
    }
    setLoading(true);
    applyDiscount({ coupon_code: selectedDiscount }, (response, err) => {
      if (response) {
        setUpdateCart();
        document.getElementById('closeDiscountModal').click();
        setShowDiscountModal(false);
        setLoading(false);
      } else {
        setLoading(false);
      }
    });
  }

  useEffect(() => {
    document.getElementById("discountModalPopup").click();
    if (token) {
      getDiscounts({}, (response, err) => {
        if (response) {
          setDiscounts(response?.data);
        } else {
          console.log(err);
        }
      })
    }
  }, [token]);

  return (
    <div className="modal modal-lg fade " id="discountModal" data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="discountModalLabel" >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-body">
            <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
              <div className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-5'>
                <h2 className='text-center'>Select Discount</h2>
                <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-start' >
                  {
                    discounts?.map((discount, index) => {
                      return (
                        <div onClick={() => setSelectedDiscount(discount?.coupon_code)} key={index} className={`cursor-pointer rounded ${selectedDiscount == discount?.coupon_code ? "bg-primary" : "bg-light"} col-3 py-4 d-flex justify-content-center align-items-center`}>
                          {discount.discount_name}
                        </div>
                      )
                    })
                  }
                </div>
                {selectedDiscount.length > 0 && <div className='bg-light col-3 py-4 d-flex justify-content-center align-items-center rounded'>
                  {selectedDiscount}
                </div>}
              </div>

              <div className=' d-flex gap-3 justify-content-between'>
                <button id="discountModalPopup" disabled={loading} data-bs-toggle="modal" className='d-none' data-bs-target="#discountModal">Noting</button>
                <button id="closeDiscountModal" disabled={loading} onClick={() => setShowDiscountModal(false)} type="button" className="btn btn-light px-5" data-bs-dismiss="modal">Cancel</button>
                <button className='btn btn-light  px-5' disabled={loading} onClick={() => handleClickUpdate()}>Update</button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiscountPopup