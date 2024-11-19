import React, { useState } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { ViewUsersAction } from "@/components/actions";
import moment from "moment";
import Router from "next/router";
import UpdateUser from "./users/Update";
import CreateUser from "./users/Create";

const UsersTab = () => {
    const [loading, setLoading] = useState(true);
    const [showEdit, setShowEdit] = useState(false);
    const [userId, setUserId] = useState("");
    const [properties, setProperties] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [tableState, setTableState] = useState(null);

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
                return row?.createdBy?.fullName || "Superadmin"
            }
        },
        {
            dataField: 'created_at',
            text: 'Created On',
            // sort: true,
            formatter: (cell, row) => {
                return moment(row.created_at).format('MM/DD/YYYY')
            }
        },
        {
            dataField: 'actions',
            text: 'Actions',
            isDummyField: true,
            csvExport: false,
            formatter: (cell, row) => {
                return <>
                    <div className="">
                        <button onClick={() => { setShowEdit(true); setUserId(row.id) }} className="btn px-2 btn-white text-dark">Edit</button>
                    </div>
                </>
            },
        },
    ];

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

    return (<div>
        {!showEdit && <div>
            <div className="mb-3">
                <button className="btn btn-light bg-white border d-flex align-items-center" onClick={() => { setShowEdit(true) }}>
                    <i className="bi bi-plus fs-4"></i>
                    Add User
                </button >
            </div >

            <div className="body table-responsive user-table">
                <BootstrapTable bootstrap4={true}
                    keyField='id'
                    loading={loading}
                    data={properties}
                    columns={columns}
                    headerWrapperClasses="thead-light"
                    pagination={paginationFactory({
                        page,
                        sizePerPage,
                        totalSize: total,
                        withFirstAndLast: true,
                        alwaysShowAllBtns: true
                    })}
                    filter={filterFactory()}
                    filterPosition="top"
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
        {showEdit && userId && <div><UpdateUser setShowEdit={(data) => setShowEdit(data)} showEdit={showEdit} userId={userId} updateTable={() => updateTable()} /></div>}
        {showEdit && !userId && <div><CreateUser setShowEdit={(data) => setShowEdit(data)} showEdit={showEdit} updateTable={() => updateTable()} /></div>}
    </div>
    )
}
export default UsersTab;