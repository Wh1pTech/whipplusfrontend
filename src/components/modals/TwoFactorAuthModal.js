import React,{ useEffect,useState } from 'react'

const TwoFactorAuthModal=({setShowTwoFactorAuth}) => {
  const [loading,setLoading]=useState(false);

  useEffect(() => {
    document.getElementById("twoFactorModalPopup").click();
  },[]);
  return (
    <div className="modal modal-lg fade " id="twoFactorModal" data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="twoFactorModalLabel" >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-body">
            <div className=' p-5  d-flex flex-column align-items-center  gap-5 overflow-auto'>
              <div className=' col-sm-10 col-12 d-flex flex-column  justify-content-center align-items-center gap-5'>
                <h2 className='text-center'>Enter Otp</h2>
                <div className=' d-flex    gap-4 flex-wrap col-10   align-items-center justify-content-start' >
                </div>
              </div>

              <div className=' d-flex gap-3 justify-content-between'>
                <button id="twoFactorModalPopup" data-bs-toggle="modal" className='d-none' data-bs-target="#twoFactorModal">Noting</button>
                <button id="closetwoFactorModal" type="button" className="btn btn-light px-5" data-bs-dismiss="modal" onClick={()=>setShowTwoFactorAuth(false)}>Cancel</button>
                <button className='btn btn-light  px-5' disabled={loading} >Update</button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TwoFactorAuthModal