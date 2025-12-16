import React from 'react';
import Skeleton from '../common/Skeleton';

const ProductCardSkeleton = ({ count = 6 }) => {
    return (
        <div className="row">
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="col-md-4 col-lg-3 mb-4">
                    <div className="card h-100">
                        {/* Product Image Skeleton */}
                        <div className="position-relative">
                            <Skeleton 
                                type="image" 
                                width="100%" 
                                height="200px" 
                                className="card-img-top"
                            />
                        </div>
                        
                        {/* Card Body Skeleton */}
                        <div className="card-body d-flex flex-column">
                            {/* Product Title */}
                            <Skeleton type="text" width="90%" height="20px" className="mb-2" />
                            
                            {/* Product Description */}
                            <Skeleton type="text" width="100%" height="16px" className="mb-1" />
                            <Skeleton type="text" width="80%" height="16px" className="mb-2" />
                            
                            {/* Category */}
                            <Skeleton type="text" width="60%" height="14px" className="mb-2" />
                            
                            {/* Price */}
                            <Skeleton type="text" width="40%" height="18px" className="mb-3" />
                            
                            {/* Action Buttons */}
                            <div className="mt-auto">
                                <div className="d-flex gap-2">
                                    <Skeleton type="text" width="60px" height="32px" />
                                    <Skeleton type="text" width="60px" height="32px" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ProductCardSkeleton;
