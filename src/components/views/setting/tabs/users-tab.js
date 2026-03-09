import React, { useState } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { textFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { ViewUsersAction } from "@/components/actions";
import moment from "moment";
import UpdateUser from "./users/Update";
import CreateUser from "./users/Create";
import { DeleteAdminUserAction } from "@/components/actions";
import { confirmAlert } from 'react-confirm-alert';
import can from "@/components/store/can";

const UsersTab = () => {
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);
    const [userId, setUserId] = useState("");
    const [properties, setProperties] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [tableState, setTableState] = useState(null);

    const handleDeleteUserAction = (id) => {
        confirmAlert({
            title: <p className='fs-4'>Are you sure you want to delete this user?</p>,
            closeOnEscape: true,
            closeOnClickOutside: true,
            buttons: [
                {
                    label: 'Yes',
                    className: 'btn btn-primary fs-6 px-5 ms-auto',
                    onClick: () => {
                        DeleteAdminUserAction(id, (response, err) => {
                            if (response) {
                                updateTable();
                            } else {
                                console.log(err);
                            }
                        });
                    }
                },
                {
                    label: 'No',
                    className: `btn btn-outline-secondary fs-6 px-5 me-auto`,
                    onClick: () => {
                        return;
                    }
                }
            ]
        });

    }
    const columns = [
        {
            dataField: 'id',
            text: '#',
            sort: true,
        },
        {
            dataField: 'email',
            text: 'Email',
            // sort: true,
            filter: textFilter()
        },
        {
            dataField: 'roleId',
            text: 'Role',
            // sort: true,
            formatter: (cell, row) => {
                return row?.roleId ? row?.roleId?.name : row.role
            },

        },
        {
            dataField: 'createdBy',
            text: 'Created By',
            // sort: true,
            formatter: (cell, row) => {
                return row?.created_by?.name || "Superadmin"
            }
        },
        {
            dataField: 'created_at',
            text: 'Created On',
            // sort: true,
            formatter: (cell, row) => {
                return moment(row.created_at).format('DD/MM/YYYY')
            }
        },
    ];

    if (can('access', 'edit users') || can('access', 'delete users')) {
        columns.push({
            dataField: 'actions',
            text: 'Actions',
            isDummyField: true,
            csvExport: false,
            formatter: (cell, row) => {
                return <>
                    <div className="d-flex gap-2">
                        {can('access', 'edit users') ? <button onClick={() => { setShowEdit(true); setUserId(row.id) }} className="btn px-3 btn-outline-secondary text-dark">Edit</button> : <></>}
                        {can('access', 'delete users') ? <button onClick={() => { handleDeleteUserAction(row.id) }} className="btn px-2 btn-primary">Delete</button> : <></>}
                    </div>

                </>
            },
        })
    }

    const updateTable = () => {
        loadData(tableState);
    }

    const loadData = (data) => {
        setLoading(true);
        ViewUsersAction(data, (response, err) => {
            if (response) {
                setProperties(response?.users);
                setTotal(response?.total);
                setLoading(false)
            } else {
                console.log(err);
            }
        });
    }

    const onTableChange = (type, newState) => {
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1
        }
        setPage(newState.page);
        setSizePerPage(newState.sizePerPage);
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

    return (<div>
        {!showEdit && <div>
            {can('access', 'create users') && <div className="mb-3">
                <button className="btn btn-light bg-white border d-flex align-items-center" onClick={() => { setShowEdit(true); setUserId(""); }}>
                    <i className="bi bi-plus fs-4"></i>
                    Add User
                </button >
            </div >}

            <div className="body table-responsive user-table p-2" style={{ overflowX: 'unset' }}>
                <BootstrapTable bootstrap4={true}
                    keyField='id'
                    loading={loading}
                    data={properties}
                    columns={columns}
                    headerWrapperClasses="thead-light"
                    pagination={paginationFactory({
                        pageListRenderer,
                        page,
                        sizePerPage,
                        totalSize: total,
                        withFirstAndLast: true,
                        alwaysShowAllBtns: true
                    })}
                    filter={filterFactory()}
                    filterPosition="top"
                    noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                    defaultSorted={[{ dataField: 'created_at', order: 'desc' }]}
                    overlay={overlayFactory()}
                    onTableChange={onTableChange}
                    remote={{
                        filter: true,
                        pagination: true,
                        sort: true,
                        cellEdit: false
                    }}
                />
            </div>
        </div >
        }
        {can('access', 'edit users') && showEdit && userId && <div><UpdateUser setShowEdit={(data) => setShowEdit(data)} showEdit={showEdit} userId={userId} updateTable={() => updateTable()} /></div>}
        {can('access', 'create users') && showEdit && !userId && <div><CreateUser setShowEdit={(data) => setShowEdit(data)} showEdit={showEdit} updateTable={() => updateTable()} /></div>}
    </div >
    )
}
export default UsersTab;