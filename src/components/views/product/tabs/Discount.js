

import { deleteDiscount, getDiscounts } from '@/components/actions';
import React, { useEffect, useState } from 'react'
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import Router, { useRouter } from 'next/router';
import { confirmAlert } from 'react-confirm-alert';
import overlayFactory from 'react-bootstrap-table2-overlay';
const Discount = () => {
    const [discounts, setDiscounts] = useState([]);
    const [page, setPage] = useState(1);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const pathName = router.asPath;
    const user = JSON.parse(localStorage.getItem('auth_profile'));
    const token = localStorage.getItem('auth_token');

    const redirectUrl = (id) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/product/discount?id=${id}`);
        } else {
            Router.push(`/product/discount?id=${id}`);
        }
    }

    useEffect(() => {
        if (token) {
            loadDiscounts({ perPage: sizePerPage, page: page });
        }
    }, [token]);



    const loadDiscounts = ({ perPage, page }) => {
        setLoading(true);
        getDiscounts({ per_page: perPage, page: page }, (response, err) => {
            if (response) {
                setDiscounts(response?.data);
                setTotal(response?.total);
                setPage(page);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }

    const columns = [
        { text: 'ID', dataField: 'id', hidden: true },
        {
            text: 'Discount Name',
            dataField: 'discount_name',
        },
        {
            text: 'Discount',
            dataField: 'value',
        },
        {
            text: 'Status',
            dataField: 'is_active',

        },
        {
            text: 'Type',
            dataField: 'type',

        },
        {
            text: 'Is Discount Product',
            dataField: 'isDiscountProduct',
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        {row?.isDiscountProduct ? 'Yes' : 'No'}
                    </div>
                );
            }
        },
        {
            text: 'Partner Type',
            dataField: 'partner_type',
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        {row?.partner_type ? 'Yes' : 'No'}
                    </div>
                );
            }
        },
        {
            'text': 'Branches',
            dataField: 'branches',
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        {row?.branches?.map(branch => branch.business_name).join(', ')}
                    </div>
                );
            }
        },
        {
            text: 'Products',
            dataField: 'products',
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        {row?.products?.map(product => product.title).join(', ')}
                    </div>
                );
            }
        },
        {
            text: 'Action',
            dataField: null,
            formatter: (cellContent, row) => {
                return (
                    <div className=' '>
                        <button disabled={row?.branch_id != user?.branch_id} className="btn btn-primary" onClick={() => redirectUrl(row.id)}>Edit</button>
                        <button disabled={row?.branch_id != user?.branch_id} className="btn btn-danger m-3" onClick={() => {
                            confirmAlert({
                                title: 'Discount',
                                message: 'Are you sure. You want to  delete this discount.',
                                buttons: [
                                    {
                                        label: 'Yes',
                                        onClick: () => deleteDiscount(row.id, (response, err) => {
                                            if (response) {
                                                loadDiscounts({ perPage: sizePerPage, page: 1 });
                                            } else {
                                                console.log(err);
                                            }
                                        })
                                    },
                                    {
                                        label: 'No',
                                        onClick: () => { }
                                    }
                                ]
                            });


                        }}>Delete</button>
                    </div>
                );
            }
        }

    ]



    const pageListRenderer = ({ pages, onPageChange }) => {
        let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');

        const currentPage = pages.find(p => p?.active)?.page;
        const totalPages = Math.ceil(total / sizePerPage);


        const renderPages = () => {
            if (totalPages > 3) {
                pageWithoutIndication.splice(Math.floor(pageWithoutIndication.length / 2), 0, {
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
        data.perPage = newState.sizePerPage;
        delete data.data;
        await loadDiscounts(data);
    }

    return (
        <div className="body table-responsive user-table " style={{ overflowX: 'unset' }}>
            <h1>Discounts</h1>

            <BootstrapTable
                keyField="id"
                overlay={overlayFactory()}
                data={discounts}
                columns={columns}
                loading={loading}
                noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                pagination={paginationFactory({
                    pageListRenderer,
                    hideSizePerPage: true,
                    page: page,
                    sizePerPage: sizePerPage,
                    totalSize: total,
                })}
                defaultSorted={[{
                    dataField: 'id', order: 'desc',
                }]}
                remote={{
                    pagination: true,
                }}

                onTableChange={onTableChange}
            />
        </div>
    )
}

export default Discount