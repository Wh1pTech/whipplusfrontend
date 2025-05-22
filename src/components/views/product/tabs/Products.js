import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import overlayFactory from 'react-bootstrap-table2-overlay';
import { confirmAlert } from "react-confirm-alert";
import canAccess from "@/components/store/can";
const { ViewProductsAction, DeleteProductAction } = require("@/components/actions");



function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const router = useRouter();
    const pathName = router.asPath;
    const token = localStorage.getItem('auth_token');

    const loadProducts = async (params) => {
        setLoading(true);
        ViewProductsAction(params, (data) => {
            setProducts(data?.data || []);
            setTotal(data?.meta.total || 1);
            setPage(params.page);
            setLoading(false);
        });

    }

    const deleteProduct = (id) => {
        confirmAlert({
            title: 'Product',
            message: 'Are you sure. You want to delete this Product.',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () =>
                        DeleteProductAction(id, (response, err) => {
                            if (response) {
                                loadProducts({ page: page, per_page: perPage });
                            }
                        })
                },
                {
                    label: 'No',
                    onClick: () => { }
                }
            ]
        });
    }

    useEffect(() => {
        if (token) {
            loadProducts({ page: page, per_page: perPage });
        }
    }, [token]);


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
                        RM{row.price}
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
        const totalPages = Math.ceil(total / perPage);


        const renderPages = () => {
            if (totalPages > 3 && pageWithoutIndication) {
                pageWithoutIndication?.splice(Math.floor(pageWithoutIndication?.length / 2), 0, {
                    page: null, active: false, disabled: true, title: '...'
                });
            }

            return pageWithoutIndication.map((p, index) => (
                <button
                    key={index}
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
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1
        }
        let data = { ...newState };
        data.per_page = newState.sizePerPage;
        delete data.data;
        await loadProducts(data);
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
                    totalSize: total,
                })}
                remote={{
                    pagination: true,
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