

import { deleteRoleAction, viewRolesAction } from '@/components/actions/RoleActions';
import React, { useEffect, useState } from 'react'
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import AddRoles from './roles/Create';
import { confirmAlert } from 'react-confirm-alert';
import overlayFactory from 'react-bootstrap-table2-overlay';




const RolesTab = () => {
    const token = localStorage.getItem('auth_token');
    const [page, setPage] = useState(1);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [roles, setRoles] = useState([]);
    const [showEdit, setShowEdit] = useState(false);
    const [currentRole, setCurrentRole] = useState({});
    const [tableState, setTableState] = useState(null);
    const [loading, setLoading] = useState(false);


    const loadData = (data) => {
        setLoading(true);
        viewRolesAction(data, (response, err) => {
            if (response) {
                setRoles(response?.data);
                setTotal(response?.meta?.total);
                setPage(data?.page);
                setLoading(false);
            } else {
                console.log(err);
            }
        }
        );
    }

    const handleUpdateTable = () => {
        loadData(tableState);
    }
    useEffect(() => {
        if (token) {
            loadData({ per_page: sizePerPage, page: page });
        }
    }, [token]);
    const columns = [
        { text: 'ID', dataField: 'id' },
        {
            text: 'Role Name',
            dataField: 'name',
        },
        {
            text: 'Actions',
            dataField: null,
            formatter: (cellContent, row) => {
                return (
                    <div className=' '>
                        <button className="btn btn-primary" onClick={() => {
                            setCurrentRole(row);
                            setShowEdit(true);
                        }}>Edit</button>
                        <button className="btn btn-danger m-3" onClick={() => {
                            confirmAlert({
                                title: 'Role',
                                message: 'Are you sure. You want to delete this role.',
                                buttons: [
                                    {
                                        label: 'Yes',
                                        onClick: () => deleteRoleAction(row.id, (response, err) => {
                                            if (response) {
                                                loadData({ per_page: sizePerPage, page: 1 });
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
    ];
    const onTableChange = (type, newState) => {
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1
        }
        let data = { ...newState };
        data.per_page = newState.sizePerPage;
        delete data.data;
        setTableState(data);
        loadData(data);
    }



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
    return <>
        {!showEdit && <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
            {/* create button */}
            <div className="d-flex justify-content-end  mb-3">
                <button className="btn btn-primary" onClick={() => setShowEdit(true)}>Add Role</button>
            </div>
            <BootstrapTable bootstrap4={true}
                keyField='id'
                overlay={overlayFactory()}
                data={roles}
                columns={columns}
                loading={loading}
                headerWrapperClasses="thead-light"
                pagination={paginationFactory({
                    pageListRenderer,
                    hideSizePerPage: true,
                    page,
                    sizePerPage,
                    totalSize: total,
                })}
                filterPosition="top"
                noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                defaultSorted={[{ dataField: 'created_at', order: 'desc' }]}
                onTableChange={onTableChange}
                remote={{
                    pagination: true,
                    sort: true,
                }}
            />
        </div>}
        {showEdit && <AddRoles currentRole={currentRole} setShowEdit={setShowEdit} updateTable={() => handleUpdateTable()} />}

    </>



}


export default RolesTab;