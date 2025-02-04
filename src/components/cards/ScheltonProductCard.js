import React from 'react'

const ScheltonProductCard = () => {
    return (
        <div className="" aria-hidden="true">
            <div className='skeleton-image-product' />
            <div className="card-body">
                <h5 className="card-title placeholder-glow">
                    <span className="placeholder col-6"></span>
                </h5>
                <p className="card-text placeholder-glow">
                    <span className="placeholder col-8"></span>
                    <span className="placeholder col-7"></span>
                    <span className="placeholder col-4"></span>
                    <span className="placeholder col-6"></span>
                    <span className="placeholder col-6"></span>
                </p>
                <div className='text-center'>
                    <a className="btn btn-primary disabled placeholder rounded-pill col-6" aria-disabled="true"></a>
                </div>
            </div>
        </div>
    )
}

export default ScheltonProductCard;