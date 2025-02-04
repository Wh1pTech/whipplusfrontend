import React from 'react'

const ScheltonOrderLoading = () => {
    return (
        <div className='skeleton-wrapper'>
            {/* Order Header Skeleton */}
            <div className='skeleton-header mb-4'>
                <div className='skeleton-line w-75 mb-2'></div>
                <div className='skeleton-line w-50'></div>
            </div>

            {/* Order Items Skeleton */}
            {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className='skeleton-item mb-3'>
                    <div className='d-flex gap-2'>
                        {/* <div className='skeleton-image'></div> */}
                        <div className='flex-grow-1'>
                            <div className='skeleton-line w-100 mb-2'></div>
                            <div className='skeleton-line w-75'></div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Order Total Skeleton */}
            <div className='skeleton-footer mt-4'>
                <div className='skeleton-line w-50 mb-2'></div>
                <div className='skeleton-line w-75'></div>
            </div>
        </div>
    )
}
export default ScheltonOrderLoading;