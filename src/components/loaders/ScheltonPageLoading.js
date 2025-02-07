import React from 'react'

const ScheltonPageLoading = () => {
    return (
        <div className='skeleton-wrapper container-fluid p-4'>
            {/* Page Navigation Skeleton */}
            <div className='skeleton-header mb-4'>
                <div className='d-flex justify-content-between align-items-center'>
                    <div className='skeleton-line w-75'></div>
                </div>
            </div>
            <div className='d-flex flex-column justify-content-between'>

                {/* Main Content Skeleton */}
                <div className=''>
                    <div className='row'>
                        {[1, 2, 3, 4, 6].map((item) => (
                            <div key={item} className=' mb-4'>
                                <div className='skeleton-item'>
                                    <div className='skeleton-line w-75 mb-2'></div>
                                    <div className='skeleton-line w-100 mb-2'></div>
                                    <div className='skeleton-line w-100 mb-2'></div>
                                    <div className='skeleton-line w-50'></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
export default ScheltonPageLoading;