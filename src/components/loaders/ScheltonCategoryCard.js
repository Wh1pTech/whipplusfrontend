import React from 'react'

const ScheltonCategoryCard = () => {
    return (
        <div className="" aria-hidden="true">
            <div className="card-body">
                <p className="card-text d-flex flex-column gap-2 ">
                    <span className="placeholder col-11 skeleton-line rounded"></span>
                    <span className="placeholder col-3 skeleton-line rounded"></span>
                    <span className="placeholder col-9 skeleton-line rounded"></span>
                    <span className="placeholder col-5 skeleton-line rounded"></span>
                    <span className="placeholder col-8 skeleton-line rounded"></span>
                </p>
            </div>
        </div>
    )
}

export default ScheltonCategoryCard;