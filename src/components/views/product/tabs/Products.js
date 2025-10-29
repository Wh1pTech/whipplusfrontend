import Router, { useRouter } from "next/router";
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import overlayFactory from 'react-bootstrap-table2-overlay';
import { confirmAlert } from "react-confirm-alert";
import canAccess from "@/components/store/can";
import ProductTableSkeleton from "@/components/loaders/ProductTableSkeleton";
import { fetchProducts, deleteProductAction } from "@/redux/products/products.actions";
const { ViewProductsAction, DeleteProductAction } = require("@/components/actions");



function Products() {
    const dispatch = useDispatch();
    const renderCount = useRef(0);
    const { products, loading, pagination } = useSelector(state => {
        console.log('🔍 Products selector called - state.products:', state.products);
        return state.products;
    });
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const hasLoaded = useRef(false);
    const isLoading = useRef(false);
    const isNavigatingBack = useRef(false);
    const isMounted = useRef(false);
    const tableInitialized = useRef(false);
    const initialLoadComplete = useRef(false);
    const router = useRouter();
    const pathName = router.asPath;
    const token = localStorage.getItem('auth_token');

    // Increment render count
    renderCount.current += 1;

    // Warn about excessive renders
    if (renderCount.current > 5) {
        console.warn(`⚠️ EXCESSIVE RENDERS DETECTED! Products component has rendered ${renderCount.current} times. This might indicate an infinite loop!`);
    }

    // Log component render
    console.log(`🔄 Products component render #${renderCount.current}:`, {
        products: products?.length || 0,
        loading,
        pagination,
        page,
        perPage,
        hasLoaded: hasLoaded.current,
        token: !!token
    });

    const loadProducts = (params) => {
        console.log('📤 loadProducts called with params:', params);
        dispatch(fetchProducts(params));
    };

    const deleteProduct = (id) => {
        confirmAlert({
            title: 'Product',
            message: 'Are you sure. You want to delete this Product.',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () => dispatch(deleteProductAction(id))
                },
                {
                    label: 'No',
                    onClick: () => { }
                }
            ]
        });
    }

    // Component mount detection
    useEffect(() => {
        isMounted.current = true;
        console.log('🏁 Component mounted');
        return () => {
            isMounted.current = false;
            console.log('🏁 Component unmounted');
        };
    }, []);

    // Initial load - only run once when component mounts
    useEffect(() => {
        console.log('🚀 Products useEffect triggered', { 
            token: !!token, 
            hasLoaded: hasLoaded.current,
            hasProducts: products.length > 0,
            isMounted: isMounted.current,
            dependencies: { token, dispatch }
        });
        
        if (token && !hasLoaded.current && !isLoading.current && isMounted.current) {
            console.log('✅ Dispatching fetchProducts for initial load');
            hasLoaded.current = true;
            isLoading.current = true;
            // Add a small delay to prevent conflict with table initialization
            setTimeout(() => {
                if (isMounted.current) {
                    dispatch(fetchProducts({ page: 1, per_page: 10 }));
                }
            }, 100);
        } else {
            console.log('⏭️ Skipping fetchProducts:', { 
                reason: !token ? 'no token' : hasLoaded.current ? 'already loaded' : isLoading.current ? 'already loading' : 'not mounted',
                token: !!token,
                hasLoaded: hasLoaded.current,
                isLoading: isLoading.current,
                isMounted: isMounted.current
            });
        }
    }, [token, dispatch]);

    // Handle navigation back scenario - when products are already loaded in Redux
    useEffect(() => {
        if (token && products.length > 0 && !hasLoaded.current && !isLoading.current) {
            console.log('🔄 Navigation back detected - products already in Redux state');
            hasLoaded.current = true;
            isNavigatingBack.current = true;
            initialLoadComplete.current = true;
            // Reset navigation flag after a short delay to allow table to initialize
            setTimeout(() => {
                isNavigatingBack.current = false;
                tableInitialized.current = true;
                console.log('🔄 Navigation back flag reset, table interactions enabled');
            }, 500); // Reduced delay for navigation back
        }
    }, [products.length, token]);

    // Track dependency changes that might cause re-renders
    useEffect(() => {
        console.log('🔍 Products dependency tracking:', {
            products: products?.length || 0,
            loading,
            pagination,
            page,
            perPage,
            hasLoaded: hasLoaded.current
        });
    }, [products, loading, pagination, page, perPage]);

    // Track dispatch function changes
    useEffect(() => {
        console.log('🔄 Dispatch function reference changed');
    }, [dispatch]);

    // Track token changes
    useEffect(() => {
        console.log('🔑 Token changed:', { hasToken: !!token });
    }, [token]);

    // Reset loading flag when loading state changes
    useEffect(() => {
        if (!loading && isLoading.current) {
            console.log('✅ API call completed, resetting loading flag');
            isLoading.current = false;
            initialLoadComplete.current = true;
            // Allow table interactions after initial load is complete
            setTimeout(() => {
                tableInitialized.current = true;
                console.log('🔄 Table initialization complete, interactions enabled');
            }, 1000); // Reduced delay for better user experience
        }
    }, [loading]);

    // Track navigation changes
    useEffect(() => {
        console.log('🧭 Navigation state changed:', {
            pathName,
            hasProducts: products.length > 0,
            hasLoaded: hasLoaded.current
        });
    }, [pathName, products.length]);

    const redirectUrl = (row) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/product/product?slug=${row.slug}`);
        } else {
            Router.push(`/product/product?slug=${row.slug}`);
        }
    }
    const columns = [
        { dataField: 'id', text: 'ID', hidden: true, sort: true },
        // {
        //     dataField: 'image_url', text: 'Product Image', formatter: (cellContent, row) => {
        //         return (
        //             <div className="d-flex align-items-center">
        //                 <img src={row.image_url} alt="product" className="img-fluid" style={{ width: '50px', height: '50px' }} />
        //             </div>
        //         );
        //     }
        // },
        { dataField: 'title', text: 'Name' },

        {
            dataField: 'sku', text: 'SKU', formatter: (cellContent, row) => {
                return (<span>{row.sku || row.slug || "N/A"}</span>
                );
            }
        },

        {
            dataField: 'categories', text: 'Category', formatter: (cellContent, row) => {
                return (

                    <div>
                        {row.categories.map(el => el.title).join(',')}
                    </div>
                );
            }
        },

        {
            dataField: null, text: 'Quantity', formatter: (cellContent, row) => {
                return (
                    <div>
                        N/A
                    </div>
                );
            }
        },

        { dataField: 'status', text: 'Status' },


        {
            dataField: null, text: 'Amount', formatter: (cellContent, row) => {
                return (
                    <div>
                        RM{Number(row.price).toFixed(2)}
                    </div>
                );
            }
        },
        {
            dataField: null, text: ''
            , formatter: (cellContent, row) => {
                return (<div className="d-flex">
                    {canAccess('access', 'edit product') && <div className='me-2'>
                        <span className="cursor-pointer text-primary" onClick={() => redirectUrl(row)}>Edit</span>
                    </div>}
                    {canAccess('access', 'delete product') &&<div className=' '>
                        <span className="cursor-pointer text-primary" onClick={() => deleteProduct(row.id)}>Delete</span>
                    </div>}
                </div>
                );
            }
        }
    ];

    const pageListRenderer = ({ pages, onPageChange }) => {
        let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');

        const currentPage = pages.find(p => p?.active)?.page;
        const totalPages = Math.ceil(pagination.totalItems / perPage);


        const renderPages = () => {
            if (totalPages > 3 && pageWithoutIndication) {
                pageWithoutIndication?.splice(Math.floor(pageWithoutIndication?.length / 2), 0, {
                    page: null, active: false, disabled: true, title: '...'
                });
            }

            return pageWithoutIndication.map((p, index) => (
                <button
                    key={p?.page !== null ? `page-${p.page}` : `ellipsis-${index}`}
                    style={{
                        backgroundColor: p?.active ? '#FFD6DF' : '',
                    }}
                    className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
                    onClick={() => onPageChange(p.page)}
                    disabled={p.disabled}
                >
                    {p.title}
                </button>
            ));
        };



        return (
            <table className='' >
                <tbody>
                    <tr className="d-flex justify-content-between p-2  align-items-center ">
                        <td>
                            <button
                                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                onClick={() => {
                                    let num = pages.find(p => p?.active).page;
                                    if (num > 1) onPageChange(num - 1);
                                }}
                                disabled={currentPage === 1}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Previous
                            </button>
                        </td>
                        <td>
                            <div className="mx-3">
                                {renderPages()}
                            </div>
                        </td>
                        <td>
                            <button
                                className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                onClick={() => {
                                    let num = pages.find(p => p.active).page;
                                    if (num < totalPages) onPageChange(num + 1);
                                }}
                                disabled={currentPage === totalPages}
                            >
                                Next
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        );
    };

    const onTableChange = async (type, newState) => {
        console.log('📊 onTableChange called:', { 
            type, 
            newState,
            tableInitialized: tableInitialized.current,
            initialLoadComplete: initialLoadComplete.current,
            hasLoaded: hasLoaded.current,
            isLoading: isLoading.current,
            isNavigatingBack: isNavigatingBack.current,
            isMounted: isMounted.current
        });
        
        // BLOCKING: Block table changes during initial load and sort operations
        if (!initialLoadComplete.current) {
            console.log('⏸️ BLOCKING onTableChange - initial load not complete yet');
            return;
        }
        
        // Block sort operations during initial table setup
        if (type === 'sort' && !tableInitialized.current) {
            console.log('⏸️ BLOCKING onTableChange - sort operation blocked during table initialization');
            return;
        }
        
        // Prevent multiple simultaneous API calls
        if (isLoading.current) {
            console.log('⏸️ Skipping onTableChange - already loading');
            return;
        }
        
        // Prevent table changes during navigation back scenario
        if (isNavigatingBack.current) {
            console.log('⏸️ Skipping onTableChange - navigating back, table still initializing');
            return;
        }
        
        // Skip if we don't have a token
        if (!token) {
            console.log('⏸️ Skipping onTableChange - no token');
            return;
        }
        
        // Additional safety check: if we haven't loaded yet and this is a sort operation, skip it
        if (!hasLoaded.current && type === 'sort') {
            console.log('⏸️ Skipping onTableChange - component not fully loaded yet, sort operation blocked');
            return;
        }
        
        // Additional safety check: ensure component is mounted
        if (!isMounted.current) {
            console.log('⏸️ Skipping onTableChange - component not mounted');
            return;
        }
        
        // Additional safety check: ensure initial load is complete
        if (!initialLoadComplete.current) {
            console.log('⏸️ Skipping onTableChange - initial load not complete');
            return;
        }
        
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1
        }
        let data = { ...newState };
        data.per_page = newState.sizePerPage;
        delete data.data;
        
        console.log('📊 onTableChange processed data:', data);
        
        // Update local state
        setPage(newState.page);
        setPerPage(newState.sizePerPage);
        
        console.log('📤 Dispatching fetchProducts from onTableChange');
        isLoading.current = true;
        // Dispatch directly to avoid dependency issues
        dispatch(fetchProducts(data));
    };

    // Show skeleton loader only while loading
    if (loading) {
        return <ProductTableSkeleton rows={perPage} />;
    }

    return (
        <div className="body table-responsive user-table" style={{ overflowX: 'unset' }}>
            <h1>Products</h1>
            <BootstrapTable bootstrap4={true}
                overlay={overlayFactory()}
                keyField='id'
                data={products}
                columns={columns}
                loading={loading}
                pagination={paginationFactory({
                    pageListRenderer,
                    hideSizePerPage: true,
                    page: page,
                    sizePerPage: perPage,
                    totalSize: pagination.totalItems,
                })}
                remote={{
                    pagination: true,
                    sort: true,
                }}
                defaultSorted={[{
                    dataField: 'id', order: 'desc',
                }]
                }
                noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                onTableChange={onTableChange}
            />
        </div>
    );
}

export default Products;