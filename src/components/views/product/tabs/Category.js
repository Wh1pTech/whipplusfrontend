import React, { useEffect, useState } from 'react';
import paginationFactory from 'react-bootstrap-table2-paginator';
import BootstrapTable from 'react-bootstrap-table-next';
import { deleteCategory, getCategories } from '@/components/actions/CategoryActions';
import Router, { useRouter } from 'next/router';
import { confirmAlert } from 'react-confirm-alert';
import overlayFactory from 'react-bootstrap-table2-overlay';
import canAccess from '@/components/store/can';


function Category() {

    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(1);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const router = useRouter();
    const pathName = router.asPath;
    const user = JSON.parse(localStorage.getItem('auth_profile'));
    const token = localStorage.getItem('auth_token');
    const redirectUrl = (id) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/product/category?id=${id}`);
        } else {
            Router.push(`/product/category?id=${id}`);
        }
    }

    const columns = [
        { dataField: 'id', text: 'ID' },
        { dataField: 'title', text: 'Name' },
        { dataField: 'products', text: 'Products' },
        { dataField: 'parent_id', text: 'Parent ID', hidden: true },
        {
            dataField: null, text: 'Action'
            , formatter: (cellContent, row) => {
                return (
                    <div className=' '>
                        {canAccess('access', 'edit category') &&<button disabled={row.branch_id != user?.branch_id} className="btn btn-primary" onClick={() => redirectUrl(row.id)}>Edit</button>}
                        {canAccess('access', 'delete category') &&  <button disabled={row.branch_id != user?.branch_id} className="btn btn-danger m-3" onClick={() => {
                            confirmAlert({
                                title: 'Category',
                                message: 'Are you sure. You want to  delete this category.',
                                buttons: [
                                    {
                                        label: 'Yes',
                                        onClick: () => deleteCategory(row.id, async (response, err) => {
                                            if (response) {
                                                await loadCategories({ perPage: sizePerPage, page: 1 });
                                            } else {
                                                console.log(err);

                                            }
                                        })
                                    },
                                    {
                                        label: 'No',
                                        onClick: () => {

                                        }
                                    }
                                ]
                            });


                        }}>Delete</button>}
                    </div>
                );
            }
        }
    ];
    async function loadCategories(params) {
        setLoading(true);
        getCategories(params, (response, err) => {
            if (response) {
                setCategories(response?.categories);
                setTotal(response?.total);
                setPage(params.page);
                setLoading(false);
            } else {
                console.log(err);
            }
        });
    }

    useEffect(() => {
        if (token) {
            loadCategories({ perPage: sizePerPage, page: page });
        }
    }, [token]);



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
        await loadCategories(data);
    }


    return (
        <div className="body table-responsive user-table" style={{ overflowX: 'unset' }}>
            <h1>Category</h1>
            <BootstrapTable
                keyField="id"
                overlay={overlayFactory()}
                loading={loading}
                data={categories}
                columns={columns}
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
    );
}

export default Category;
