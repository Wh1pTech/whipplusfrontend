import React from 'react'

const ScheltonProductCard = () => {
    return (
        <div className="" aria-hidden="true">
            <div className='skeleton-image-product' />
            <div className="card-body mt-1">
                <p className="card-text d-flex flex-column gap-1 ">
                    <span className=" col-11 skeleton-line rounded"></span>
                    <span className=" col-3 skeleton-line rounded"></span>
                    <span className=" col-9 skeleton-line rounded"></span>
                    <span className=" col-5 skeleton-line rounded"></span>
                    <span className=" col-8 skeleton-line rounded"></span>
                </p>
                <div className='text-center'>
                    <a className="btn btn-primary disabled placeholder rounded-pill col-6" aria-disabled="true"></a>
                </div>
            </div>
        </div>
    )
}

export default ScheltonProductCard;