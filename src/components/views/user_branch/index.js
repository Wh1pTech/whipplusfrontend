import React, { useEffect, useState } from 'react'
import BootstrapTable from 'react-bootstrap-table-next'
import paginationFactory from 'react-bootstrap-table2-paginator'
import Create from './create';
import { updateInviteBranchStatus, ViewUserBranchAction } from '@/components/actions';
import overlayFactory from 'react-bootstrap-table2-overlay'
import { partnerTypeOptions } from '@/components/constants/AppConstant';
import AccessPermissionModal from '@/components/modals/AccessPermissionModal';
import { useSelector } from 'react-redux';
import Switch from "react-switch";
import DeletePermissionModal from '@/components/modals/DeletePermissionModal';

const UserBranch = () => {
    const [page, setPage] = useState(1);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [total, setTotal] = useState(0);
    const [showAccessPermission, setShowAccessPermission] = useState(false);
    const [deleteAccessPermission, setDeleteAccessPermission] = useState(0);
    const [branch, setBranch] = useState([]);
    const [showEdit, setShowEdit] = useState(false);
    const [currentBranch, setCurrentBranch] = useState(null);
    const [loading, setLoading] = useState(false);
    const token = localStorage.getItem('auth_token');
    const [searchTimeout, setSearchTimeout] = useState(null);
    const user = useSelector(state => state.data.user);
    console.log(user)
    async function loadData(data) {
        setLoading(true);
        ViewUserBranchAction(data, (response, err) => {
            console.log(response);
            if (response) {
                setBranch(response.data.data || []);
                setTotal(response.data.total || 0);
                setPage(response.data?.current_page || 1);
                setLoading(false);
            } else {
                console.log(err);
            }
        })
    }
    useEffect(() => {
        if (token) {
            loadData({ page: page, per_page: sizePerPage, branch_id: user?.branch_id });
        }
    }, [token]);

    function handleToggle(id, is_active) {
        console.log(id, 'id');
        updateInviteBranchStatus(id, { is_active }, (response, error) => {
            console.log(response, error);
            loadData({ page: 1, per_page: sizePerPage, branch_id: user?.branch_id });
        })
    }
    const columns = [

        {
            dataField: 'id',
            text: '#',
            sort: true,
        },
        {
            dataField: 'user_name',
            text: 'User Name',
            sort: true,
            formatter: (cell, row) => {
                return row?.user?.user_name ? row?.user?.user_name : "N/A"
            },


        },
        {
            dataField: 'email',
            text: 'Email',
            formatter: (cell, row) => {
                return row?.user?.email ? row?.user?.email : "N/A"
            },

        },


        {
            dataField: 'invite_accepted',
            text: 'Invite Status',
            formatter: (cell, row) => {
                if (row?.invite_accepted == 0) {
                    return "Pending";
                } else if (row?.invite_accepted === 1) {
                    return "Accepted";
                } else {
                    return "Rejected";
                }
            }
        },
        {
            dataField: "is_active",
            text: "Active",
            formatter: (cell, row) => (
                <Switch
                    checked={row.is_active}
                    onChange={() => handleToggle(row.id, !row.is_active)}
                    onColor="#86d3ff"
                    offColor="#ccc"
                    uncheckedIcon={false}
                    checkedIcon={false}
                />
            ),
        },
        {
            text: "Action",
            formatter: (cell, row) => {
                return <button onClick={() => {
                    setDeleteAccessPermission(row.id);
                    setCurrentBranch(row);
                }} className="btn btn-danger">Delete</button>
            }

        },
    ];



    const onTableChange = (type, newState) => {
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1
        }
        setPage(newState.page);
        setSizePerPage(newState.sizePerPage);
        let data = { ...newState };
        data.per_page = newState.sizePerPage;
        delete data.data;
        loadData(data);
    }

    const handleSearchChange = (e) => {
        const searchQuery = e.target.value;

        // Clear the existing timeout
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }

        // Set a new timeout
        const timeoutId = setTimeout(() => {
            loadData({ page: 1, per_page: sizePerPage, keyword: searchQuery, branch_id: user?.branch_id });
        }, 500);

        setSearchTimeout(timeoutId);
    };

    // Clear timeout on component unmount
    useEffect(() => {
        return () => {
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
        };
    }, [searchTimeout]);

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

    const updateTable = async () => {
        await loadData({ page: page, per_page: sizePerPage, branch_id: user?.branch_id });
    }


    return (
        <>
            {!showEdit && <div>
                <p className="fs-22 fw-bold">Invite User</p>
                <div className="d-flex justify-content-between flex-wrap align-items-center">
                    <div className="input-group my-3  w-75">
                        <span className="input-group-text bg-white text-secordary border" htmlFor="email" id="email">
                            <i className="bi bi-search "></i>
                        </span>
                        <input type="search"
                            name="search"
                            placeholder="Search here"
                            id="search"
                            className="form-control searchbar border-left-none"
                            style={{}}
                            onChange={handleSearchChange}
                        />
                    </div>
                    <button className="btn btn-primary  h-50 py-2" onClick={() => {
                        setCurrentBranch(null);
                        setShowAccessPermission(true)
                    }}>Invite  User</button>
                </div>

                <div className="body table-responsive user-table" style={{ overflowX: 'unset' }}>
                    <BootstrapTable bootstrap4={true}
                        keyField='id'
                        loading={loading}
                        data={branch}
                        overlay={overlayFactory()}
                        columns={columns}
                        headerWrapperClasses="thead-light"
                        pagination={paginationFactory({
                            pageListRenderer,
                            hideSizePerPage: true,
                            page: page,
                            sizePerPage: sizePerPage,
                            totalSize: total,
                        })}
                        noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                        defaultSorted={[{ dataField: 'created_at', order: 'desc' }]}
                        onTableChange={onTableChange}
                        remote={{
                            pagination: true,
                        }}
                    />
                </div>
            </div>}
            {showAccessPermission && <AccessPermissionModal
                show={showAccessPermission}
                onClose={() => { setShowAccessPermission(false); updateTable(); }}
                currentUser={{
                    branch_id: user?.branch_id || "",
                }}
            />}
            {deleteAccessPermission && <DeletePermissionModal
                show={deleteAccessPermission}
                onClose={() => { setDeleteAccessPermission(0); updateTable(); }}
                currentUser={{
                    branch_id: user?.branch_id || "",
                }}
            />}
            {showEdit && <Create updateTable={updateTable} setShowEdit={setShowEdit} currentBranch={currentBranch} />}
        </>
    )
}

export default UserBranch;