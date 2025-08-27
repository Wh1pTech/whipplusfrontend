import React from 'react'

const ScheltonIntegrationCard = () => {
    return (
        <div className="mb-4">
            <div className="skeleton-line w-25 mb-3"></div>
            <div className="p-3 border rounded bg-light">
                <div className="d-flex justify-content-between align-items-center">
                    <div className="flex-grow-1">
                        {/* Integration title skeleton */}
                        <div className="skeleton-line w-50 mb-2"></div>
                        {/* Description skeleton */}
                        <div className="skeleton-line w-75 mb-1"></div>
                        <div className="skeleton-line w-60 mb-1"></div>
                        {/* Additional info skeleton */}
                        <div className="skeleton-line w-40"></div>
                    </div>
                    <div className="ms-3">
                        {/* Button skeleton */}
                        <div className="skeleton-line w-32 h-32 rounded"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ScheltonIntegrationCard;
