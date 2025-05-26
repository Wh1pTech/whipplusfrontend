import React, { useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { deleteCustomerAction, ViewLogisticsCustomersAction } from "@/components/actions";
import moment from "moment";
import DateRangePicker from 'rsuite/DateRangePicker';
import CustomerRequest from "./edit";
import { confirmAlert } from "react-confirm-alert";
import canAccess from "@/components/store/can";

function Customer() {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const [properties, setProperties] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [sizePerPage, setSizePerPage] = useState(10);
    const [tableState, setTableState] = useState(null);
    const [timeFilter, setTimeFilter] = useState(null);
    const [dateFilter, setDateFilter] = useState(null);
    const query = useRouter().query;

    useEffect(() => {
        if (timeFilter || dateFilter) {
            tableState.start_time = timeFilter[0];
            tableState.end_time = timeFilter[1];
        }
        if (dateFilter) {

            tableState.start_date = new Date(dateFilter[0]).toISOString();
            tableState.end_date = new Date(dateFilter[1]).toISOString();
        }

        if (tableState?.page)
            tableState.page = 1;
        loadData(tableState);
        setPage(1);
    }, [timeFilter, dateFilter]);

    const handleDeleteCustomer = (id) => {
        confirmAlert({
            title: 'Confirm to delete',
            message: 'Are you sure you want to delete this customer?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () => {
                        setLoading(true);
                        deleteCustomerAction(id, (response, err) => {
                            setLoading(false);
                            if (response) {
                                loadData(tableState);
                            } else {
                                console.log(err);
                            }
                        });
                    }
                },
                {
                    label: 'No',
                    onClick: () => {
                        return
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
            dataField: 'name',
            text: 'Name',
            // sort: true,
            // filter: textFilter()
        },
        {
            dataField: 'email',
            text: 'Email',
            // sort: true,
            filter: textFilter()
        },
        {
            dataField: 'phone_number',
            text: 'Phone Number',
            // sort: true,
            // filter: textFilter()
        },
        // {
        //     dataField: 'dob',
        //     text: 'DOB',
        //     formatter: (cell, row) => {
        //         return moment(row.created_at).format('DD/MM/YYYY')
        //     }
        //     // sort: true,
        //     // filter: textFilter()
        // },

        // {
        //     dataField: 'roleId',
        //     text: 'Role',
        //     // sort: true,
        //     formatter: (cell,row) => {
        //         return row?.roleId? row?.roleId?.name:row.role
        //     },
        // },
        // {
        //     dataField: 'is_approved',
        //     text: 'Status',
        // },
        {
            dataField: 'created_at',
            text: 'Created On',
            // sort: true,
            formatter: (cell, row) => {
                return moment(row.created_at).format('DD/MM/YYYY')
            }
        },
        {
            dataField: 'view',
            text: 'Action',
            isDummyField: true,
            csvExport: false,
            formatter: (cell, row) => {
                return <>
                    <div className="">
                        {canAccess('access', 'view customers') && <button onClick={() => router.push(`/logistics/customers/view/${row?.id}`)} className="btn px-2 btn-white text-dark">View</button>}
                        {/* delete button */}
                        {canAccess('access', 'delete customers') &&<button onClick={() => {
                            handleDeleteCustomer(row?.id);
                        }} className="btn px-2 btn-white btn-primary">Delete</button>}
                        {/* edit button */}
                    </div>
                </>
            },
        },
    ];

    function capitalizeFirstLetter(val) {
        if (val === "all") {
            return String(val).charAt(0).toUpperCase() + String(val).slice(1);
        } else {
            return String("request").charAt(0).toUpperCase() + String("request").slice(1);
        }
    }


    const loadData = (data) => {
        setLoading(true);

        ViewLogisticsCustomersAction(data, (response, err) => {
            if (response) {
                setProperties(response?.data?.data);
                setTotal(response?.data?.total);
                setLoading(false)
            } else {
                setLoading(false);
                console.log(err);
            }
        });
    }

    const onTableChange = (type, newState) => {
        setLoading(true);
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
        setLoading(false);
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

    return (<div className="">
        <p className="fs-22 fw-bold">Customers - {capitalizeFirstLetter(router.query.user || 'all')}</p>
        {/* <div className="input-group my-3">
                        <span className="input-group-text bg-white text-secordary" htmlFor="email" id="email">
                            <i className="bi bi-search "></i>
                        </span>
                        <input type="search"
                            name="search"
                            placeholder="Search here"
                            id="search"
                            className="form-control searchbar border-left-none"
                            style={{}}
                        />

                    </div> */}
        <div className="my-5 d-flex gap-3 align-items-center">
            <div className="d-flex gap-2 justify-content-center align-items-center">
                <span>Time:</span>
                <DateRangePicker ranges={[
                    "Today",
                ]} format="HH:mm:ss" onChange={(e) => {

                    if (!e == null) {
                        setTimeFilter(null);
                        delete tableState.start_time;
                        delete tableState.end_time;
                        return
                    }
                    let endHour = (e[1].getHours()).toString().padStart(2, '0');
                    let endMinute = e[1].getMinutes().toString().padStart(2, '0');
                    let endSecond = e[1].getSeconds().toString().padStart(2, '0');
                    let startHour = e[0].getHours().toString().padStart(2, '0');
                    let startMinute = e[0].getMinutes().toString().padStart(2, '0');
                    let startSecond = e[0].getSeconds().toString().padStart(2, '0');
                    let start = `${startHour}:${startMinute}:${startSecond}`;
                    let end = `${endHour}:${endMinute}:${endSecond}`;
                    setTimeFilter([start, end]);
                }} />
            </div>
            <div className="d-flex gap-2 justify-content-center align-items-center">
                <span>Date:</span>
                <DateRangePicker onChange={(e) => {
                    if (e == null) {
                        setDateFilter(null);
                        delete tableState.start_date;
                        delete tableState.end_date;
                        return
                    }
                    //add one day to the end date
                    e[1].setDate(e[1].getDate() + 1);
                    e[0].setDate(e[0].getDate() + 1);
                    //reset the time to 00:00:00
                    e[0].setHours(0, 0, 0);
                    e[1].setHours(0, 0, 0);
                    setDateFilter(e);
                }} />
            </div>
        </div>

        <div className="body table-responsive user-table px-2" style={{ overflowX: 'unset' }}>
            <BootstrapTable bootstrap4={true}
                keyField='id'
                loading={loading}
                data={properties}
                columns={columns}
                headerWrapperClasses="thead-light"
                pagination={paginationFactory({
                    pageListRenderer,
                    hideSizePerPage: true,
                    page: page,
                    sizePerPage: sizePerPage,
                    totalSize: total,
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
    </div>

    )


}
export default Customer;  