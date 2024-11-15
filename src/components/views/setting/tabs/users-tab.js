import React, { useState } from "react";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { ViewUsersAction } from "@/components/actions";
import moment from "moment";

const UsersTab = () => {
    const [loading, setLoading] = useState(true);
    const [properties, setProperties] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [tableState, setTableState] = useState(null);

    console.log("****properties", properties);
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
            dataField: 'createdAt',
            text: 'Created On',
            // sort: true,
            formatter: (cell, row) => {
                return moment(row.createdAt).format('MM/DD/YYYY')
            }
        },
        // {
        //     dataField: 'actions',
        //     text: 'Actions',
        //     isDummyField: true,
        //     csvExport: false,
        //     formatter: (cell, row) => {
        //         return <>
        //             <div className="table-btns">
        //                 {Can("access", "edit_adminManagement") && <Tooltip placement="top" title={"Edit"}>
        //                     <button onClick={() => { history(`/app/users/update/${row._id}`) }} className="btn px-2 btn-default text-success"><EditOutlined /></button>
        //                 </Tooltip>}

        //                 {Can("access", "delete_adminManagement") && <Tooltip placement="top" title={"Delete"}>
        //                     <button onClick={() => { confirmDelete([row._id]) }} className="btn px-2 btn-default text-danger"><DeleteOutlined /></button>
        //                 </Tooltip>}
        //             </div>
        //         </>
        //     },
        // },
    ];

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

    return (
        <div>
            <div className="mb-3">
                <button className="btn btn-light bg-white border d-flex align-items-center">
                    <i class="bi bi-plus fs-4"></i>
                    Add User
                </button>
            </div>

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
                    defaultSorted={[{ dataField: 'createdAt', order: 'desc' }]}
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
        </div>
    )
}
export default UsersTab;