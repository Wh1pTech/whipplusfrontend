import React from 'react';
import Skeleton from '../common/Skeleton';

const DiscountFormSkeleton = () => {
    return (
        <div>
            {/* Header Skeleton */}
            <div className='d-flex flex-row column-gap-2 mb-4'>
                <Skeleton type="text" width="80px" height="32px" />
                <Skeleton type="text" width="120px" height="24px" />
            </div>

            <div className="container px-3">
                {/* Form Header */}
                <div className="d-flex flex-row align-items-center mb-4">
                    <div>
                        <Skeleton type="text" width="150px" height="24px" className="mb-2" />
                        <Skeleton type="text" width="200px" height="16px" />
                    </div>
                    <div className="ms-auto d-flex flex-row flex-wrap gap-2 mb-auto">
                        <Skeleton type="text" width="60px" height="32px" />
                        <Skeleton type="text" width="60px" height="32px" />
                    </div>
                </div>
                
                <hr className="py-2" />

                {/* Form Fields */}
                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="100px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="120px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="60px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="80px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="100px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="80px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="140px" height="20px" />
                    </div>
                    <div className="col-sm-6 d-flex align-items-center">
                        <Skeleton type="text" width="60px" height="24px" />
                    </div>
                </div>

                {/* Conditional Fields Skeleton */}
                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="100px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="80px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                <div className="mb-3 row">
                    <div className="col-sm-3">
                        <Skeleton type="text" width="80px" height="20px" />
                    </div>
                    <div className="col-sm-6">
                        <Skeleton type="text" width="100%" height="42px" />
                    </div>
                </div>

                {/* Form Actions */}
                <div className="my-5 text-end">
                    <Skeleton type="text" width="60px" height="32px" />
                    <Skeleton type="text" width="80px" height="32px" className="ms-3" />
                </div>
            </div>
        </div>
    );
};

export default DiscountFormSkeleton;
