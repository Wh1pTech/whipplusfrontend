import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '@/redux/products/products.actions';
import ProductCardSkeleton from '@/components/loaders/ProductCardSkeleton';
import ProductTableSkeleton from '@/components/loaders/ProductTableSkeleton';

const ProductListWithRedux = ({ viewType = 'grid' }) => {
    const dispatch = useDispatch();
    const { products, loading, error, pagination } = useSelector(state => state.products);

    useEffect(() => {
        // Fetch products when component mounts
        dispatch(fetchProducts({ page: 1, per_page: 12 }));
    }, [dispatch]);

    const handlePageChange = (newPage) => {
        dispatch(fetchProducts({ 
            page: newPage, 
            per_page: pagination.perPage 
        }));
    };

    const handleSearch = (searchTerm) => {
        dispatch(fetchProducts({ 
            page: 1, 
            per_page: pagination.perPage,
            search: searchTerm 
        }));
    };

    // Show skeleton loader while loading
    if (loading) {
        return viewType === 'grid' ? 
            <ProductCardSkeleton count={12} /> : 
            <ProductTableSkeleton rows={10} />;
    }

    // Show error state
    if (error) {
        return (
            <div className="alert alert-danger" role="alert">
                <h4 className="alert-heading">Error!</h4>
                <p>{error}</p>
                <hr />
                <button 
                    className="btn btn-outline-danger" 
                    onClick={() => dispatch(fetchProducts({ page: 1, per_page: 12 }))}
                >
                    Try Again
                </button>
            </div>
        );
    }

    // Show empty state
    if (products.length === 0) {
        return (
            <div className="text-center py-5">
                <h3>No products found</h3>
                <p className="text-muted">Try adjusting your search criteria</p>
                <button 
                    className="btn btn-primary" 
                    onClick={() => dispatch(fetchProducts({ page: 1, per_page: 12 }))}
                >
                    Refresh
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Product Grid View */}
            {viewType === 'grid' && (
                <div className="row">
                    {products.map((product) => (
                        <div key={product.id} className="col-md-4 col-lg-3 mb-4">
                            <div className="card h-100">
                                <img 
                                    src={product.image_url || '/placeholder.jpg'} 
                                    className="card-img-top" 
                                    alt={product.title}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                />
                                <div className="card-body d-flex flex-column">
                                    <h5 className="card-title">{product.title}</h5>
                                    <p className="card-text text-muted small">
                                        {product.categories?.map(cat => cat.title).join(', ')}
                                    </p>
                                    <div className="mt-auto">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="h5 text-primary">RM {Number(product.price).toFixed(2)}</span>
                                            <span className={`badge ${product.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                                                {product.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Product Table View */}
            {viewType === 'table' && (
                <div className="table-responsive">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>SKU</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <td>
                                        <div className="d-flex align-items-center">
                                            <img 
                                                src={product.image_url || '/placeholder.jpg'} 
                                                alt={product.title}
                                                className="rounded me-2"
                                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                            />
                                            {product.title}
                                        </div>
                                    </td>
                                    <td>{product.sku || product.slug || 'N/A'}</td>
                                    <td>
                                        {product.categories?.map(cat => cat.title).join(', ')}
                                    </td>
                                    <td>RM {Number(product.price).toFixed(2)}</td>
                                    <td>
                                        <span className={`badge ${product.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                                            {product.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="btn-group" role="group">
                                            <button className="btn btn-sm btn-outline-primary">Edit</button>
                                            <button className="btn btn-sm btn-outline-danger">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            <div className="d-flex justify-content-between align-items-center mt-4">
                <div>
                    <p className="text-muted mb-0">
                        Showing {((pagination.currentPage - 1) * pagination.perPage) + 1} to{' '}
                        {Math.min(pagination.currentPage * pagination.perPage, pagination.totalItems)} of{' '}
                        {pagination.totalItems} results
                    </p>
                </div>
                <nav>
                    <ul className="pagination mb-0">
                        <li className={`page-item ${pagination.currentPage === 1 ? 'disabled' : ''}`}>
                            <button 
                                className="page-link" 
                                onClick={() => handlePageChange(pagination.currentPage - 1)}
                                disabled={pagination.currentPage === 1}
                            >
                                Previous
                            </button>
                        </li>
                        <li className="page-item active">
                            <span className="page-link">{pagination.currentPage}</span>
                        </li>
                        <li className={`page-item ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''}`}>
                            <button 
                                className="page-link" 
                                onClick={() => handlePageChange(pagination.currentPage + 1)}
                                disabled={pagination.currentPage === pagination.totalPages}
                            >
                                Next
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>
    );
};

export default ProductListWithRedux;
