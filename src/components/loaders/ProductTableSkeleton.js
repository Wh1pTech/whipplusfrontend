import React from 'react';
import Skeleton from '../common/Skeleton';

const ProductTableSkeleton = ({ rows = 5 }) => {
    return (
        <div className="body table-responsive user-table" style={{ overflowX: 'unset' }}>
            <h1>Products</h1>
            <div className="table-responsive">
                <table className="table table-striped">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Quantity</th>
                            <th>Status</th>
                            <th>Amount</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: rows }).map((_, index) => (
                            <tr key={index}>
                                <td>
                                    <Skeleton type="text" width="120px" height="16px" />
                                </td>
                                <td>
                                    <Skeleton type="text" width="80px" height="16px" />
                                </td>
                                <td>
                                    <Skeleton type="text" width="100px" height="16px" />
                                </td>
                                <td>
                                    <Skeleton type="text" width="60px" height="16px" />
                                </td>
                                <td>
                                    <Skeleton type="text" width="70px" height="16px" />
                                </td>
                                <td>
                                    <Skeleton type="text" width="80px" height="16px" />
                                </td>
                                <td>
                                    <div className="d-flex gap-2">
                                        <Skeleton type="text" width="30px" height="16px" />
                                        <Skeleton type="text" width="40px" height="16px" />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Pagination skeleton */}
            <div className="d-flex justify-content-between align-items-center p-2">
                <div className="d-flex align-items-center gap-3">
                    <Skeleton type="text" width="120px" height="32px" />
                </div>
                <div className="d-flex align-items-center gap-2">
                    <Skeleton type="text" width="80px" height="32px" />
                    <Skeleton type="text" width="40px" height="32px" />
                    <Skeleton type="text" width="40px" height="32px" />
                    <Skeleton type="text" width="40px" height="32px" />
                    <Skeleton type="text" width="60px" height="32px" />
                </div>
                <div className="d-flex align-items-center gap-3">
                    <Skeleton type="text" width="100px" height="32px" />
                </div>
            </div>
        </div>
    );
};

export default ProductTableSkeleton;
