import { useEffect, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import DateRangePicker from 'rsuite/DateRangePicker';
import { deleteTransactionsAction, permanentDeleteTransactionsAction, SyncDraftOrderAction, ViewTransactionsAction } from "@/components/actions";
import { confirmAlert } from 'react-confirm-alert';
import Router from 'next/router';
import Select from 'react-select';
import { paymentTypeOptions, ROLE, partnerTypeOptions } from "@/components/constants/AppConstant";
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import StatsCard from "@/components/cards/StatsCard";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import overlayFactory from 'react-bootstrap-table2-overlay';
import canAccess from "@/components/store/can";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};

function Transaction() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [disabled, setDisabled] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(20);
    const [tableState, setTableState] = useState({});
    const [timeFilter, setTimeFilter] = useState(null);
    const [dateFilter, setDateFilter] = useState([
        moment().subtract(7, 'days').startOf('day').toDate(),
        moment().endOf('day').toDate()
    ]);
    const [activeFilter, setActiveFilter] = useState('All');
    const [salesData, setSalesData] = useState({});
    const [paymentStatus, setPaymentStatus] = useState("All");
    const user = useSelector(state => state.data.user);

    const [selectedPartnerType, setSelectedPartnerType] = useState(user?.parent_branch_id ? partnerTypeOptions.filter(item => item.value === user?.branch?.partner_type)[0]?.value : partnerTypeOptions[0]?.value);
    const pathName = usePathname();
    const loadTransactions = async (params) => {
        setDisabled(true);
        setActiveFilter(paymentStatus);
        if (paymentStatus === "All") {
            params.status = "";
        } else {
            params.status = paymentStatus;
        }
        if (selectedPartnerType) {
            params.partner_type = selectedPartnerType;
        }
        // Add filter parameters
        const apiParams = { ...params };
        if (params.filters?.tracking_number?.filterVal) {
            apiParams.tracking_number = params.filters.tracking_number.filterVal;
        }
        if (params.filters?.customer_name?.filterVal) {
            apiParams.customer_name = params.filters.customer_name.filterVal;
        }
        if (params.filters?.order_number?.filterVal) {
            apiParams.order_number = params.filters.order_number.filterVal;
        }

        // Add sorting parameters
        if (params.sortField === 'updated_at') {
            apiParams.sort_by = 'updated_at';
            apiParams.sort_order = params.sortOrder;
        } else if (params.sortField === 'amount') {
            apiParams.sort_by = 'amount';
            apiParams.sort_order = params.sortOrder;
        }

        setLoading(true);
        ViewTransactionsAction(apiParams, (response, error) => {
            if (response) {
                setTransactions(response?.data?.data || []);
                setTotal(response?.data?.total || 1);
                setPage(params?.page);
                setLoading(false);
                setDisabled(false);
                setSalesData(response || {});
                // setTableState(params);
            } else {
                setLoading(false);
                setDisabled(true);
            }
        });
    }
    const handleCancelOrder = (row) => {
        if (disabled) {
            return;
        }
        setDisabled(true);
        confirmAlert({
            title: 'Order',
            message: 'Are you sure you want to cancel this order?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () =>
                        deleteTransactionsAction(row.id, (response, err) => {
                            if (response) {
                                setDisabled(false);
                                loadTransactions(tableState);
                            } else {
                                setDisabled(false);
                                console.log(err);
                            }
                        })
                },
                {
                    label: 'No',
                    onClick: () => {
                        setDisabled(false);
                    }
                }
            ]
        });
    }
    const handleDeleteOrder = (row) => {
        setDisabled(true);
        confirmAlert({
            title: 'Order',
            message: 'Are you sure you want to delete this order?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () =>
                        permanentDeleteTransactionsAction(row.id, (response, err) => {
                            if (response) {
                                setDisabled(false);
                                loadTransactions(tableState);
                            } else {
                                setDisabled(false);
                                console.log(err);
                            }
                        })
                },
                {
                    label: 'No',
                    onClick: () => {
                        setDisabled(false);
                    }
                }
            ]
        });
    }
    const filterRenderer = (onFilter, column) => {
        const selectedValue = column.filterValue ? column.filterValue.value : '';

        return (
            <Select
                type="text"
                styles={customStyles}
                value={paymentTypeOptions.filter(item => item.value !== 'cod').find(option => option.value === selectedValue)}
                onChange={(selectedOption) => {
                    const filterValue = selectedOption ? selectedOption.value : '';
                    onFilter(filterValue); // Pass only the value to the onFilter function
                    column.filterValue = selectedOption || { label: '', value: '' }; // Update column.filterValue
                }}
                options={[{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')]}
                placeholder="Select Payment"
            />
        );
    };

    const redirectUrl = (id) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/transaction/${id}`)
        } else {
            Router.push(`/transaction/${id}`)
        }
    };
    const redirectToMenuUrl = (id) => {
        if (pathName.match('/logistics')) {
            Router.push('/logistics/menu')
        } else {
            Router.push('/dashboard')
        }
    };

    const handleDraftStatusChange = (row) => {
        setDisabled(true);
        if (user?.role === ROLE.SUPERADMIN) {
            toast.error("Superadmin cannot checkout draft order");
            setDisabled(false);
            return;
        } else {
            const payload = {
                order_id: row.order_id,
            }
            SyncDraftOrderAction(payload, (response, err) => {
                if (response) {
                    setDisabled(false);
                    redirectToMenuUrl();

                } else {
                    setDisabled(false);
                    console.log("*****err", err);
                }
            })
        }
    }

    const columns = [

        {
            dataField: 'id', text: '#', formatter: (cellContent, row, index) => {
                return (
                    <>
                        {index + 1}
                    </>
                )
            }
        },
        {
            dataField: 'order_number',
            text: 'Order Number',
            filter: textFilter({
                placeholder: 'Search order...',
                className: 'form-control form-control-sm'
            }),
            formatter: (cellContent, row) => {
                return (
                    <>
                        {row?.order?.order_number}
                    </>
                )
            }
        },
        {
            dataField: 'tracking_number',
            text: 'Tracking Number',
            filter: textFilter({
                placeholder: 'Search tracking...',
                className: 'form-control form-control-sm'
            }),
            formatter: (cellContent, row) => {
                if (row?.status == 'draft') {
                    return 'Draft'
                } else if (row?.status == 'unpaid') {
                    return 'Unpaid'
                } else {
                    return row?.order?.ninja_order_id
                }
            }
        },
        {
            dataField: 'amount',
            text: 'Amount',
            sort: true,
            formatter: (cellContent, row) => {
                return (
                    <div>
                        RM {row?.amount}
                    </div>
                );
            }
        },
        {
            dataField: 'payment_method',
            text: 'Payment Method',
            formatter: (cellContent, row) => {
                if (row?.status == 'draft') {
                    return 'N/A'
                } else if (row?.status == 'unpaid') {
                    return 'Unpaid'
                } else {
                    return (paymentTypeOptions.find(option => option.value == row?.payment_method)?.label) || 'N/A'
                }
            },
            width: '100px',
            filterRenderer: (onFilter, column) => filterRenderer(onFilter, column),
            filter: selectFilter({
                options: [{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')].reduce((acc, option) => {
                    acc[option.value] = option.label;
                    return acc;
                }, {}),
            }),
        },
        {
            dataField: 'customer_name',
            text: 'Customer Name',
            filter: textFilter({
                placeholder: 'Search customer...',
                className: 'form-control form-control-sm'
            }),
            formatter: (cellContent, row) => {
                return (<>{row?.customeraddressshipping_name || ""}</>);
            }
        },
        {
            dataField: 'payment_method_amount',
            text: 'COD',
            // filter: selectFilter({
            //     options: [{ label: 'Yes', value: '1' }, { label: 'NO', value: '0' }, ].reduce((acc, option) => {
            //         acc[option.value] = option.label;
            //         return acc;
            //     }, {}),
            // }),
            formatter: (cellContent, row) => {
                return (<>{parseFloat(row?.order?.payment_method_amount) > 0 ? "Yes" : "No"}</>);
            }
        },
        {
            dataField: 'store_id', text: 'Store Id', formatter: (cellContent, row) => {
                return (<>{row?.branch?.store_id ?? "N/A"}</>);
            }
        },
        {
            dataField: 'ninja_van_status',
            text: 'Ninja Van Status',
            formatter: (cellContent, row) => {
                return (<>{row?.order?.ninja_van_status || "N/A"}</>)
            }
        },
        {
            dataField: 'updated_at',
            text: 'Date',
            sort: true,
            formatter: (cell, row) => {
                return moment(row?.updated_at).format('DD/MM/YYYY')
            },
            sortFunc: (a, b, order) => {
                if (order === 'asc') {
                    return new Date(a) - new Date(b);
                }
                return new Date(b) - new Date(a);
            }
        },
        {
            text: 'Action',
            dataField: null,
            formatter: (cellContent, row) => {
                return (

                    <div className=' '>
                        {canAccess('access', 'view transactions') && <button
                            className="btn btn-primary"
                            disabled={disabled}
                            onClick={() => redirectUrl(row.id)}
                        >
                            View
                        </button>}
                        {(row?.status !== 'cancelled') && ((row?.status !== 'unpaid')) && (
                            <button className="btn btn-danger ms-3" disabled={disabled} onClick={() => {
                                handleCancelOrder(row);
                            }}>Return</button>
                        )}
                        {canAccess('access', 'create transactions') && ((row?.status == 'draft') || (row?.status == 'unpaid')) && (
                            <>
                                <button className="btn btn-primary ms-3" disabled={disabled} onClick={() => {
                                    handleDeleteOrder(row);
                                }}>Delete</button>                            <button className="btn btn-primary ms-3" disabled={disabled} onClick={() => {
                                    handleDraftStatusChange(row);
                                }}>Checkout</button></>

                        )}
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

        // Handle filters
        if (type === 'filter') {
            data.filters = newState.filters;
            data.page = 1; // Reset to first page when filtering
        }

        // Handle sorting
        if (type === 'sort') {
            data.sortField = newState.sortField;
            data.sortOrder = newState.sortOrder;
        }

        delete data.data;

        await loadTransactions({
            ...tableState,
            ...data
        });
        setTableState((prevState) => {
            return {
                ...prevState,
                ...data
            }
        });
    }
    useEffect(() => {
        if (paymentStatus) {
            loadTransactions({
                ...tableState,
                status: paymentStatus,
                page: 1,
                sortOrder: 'desc',
                sortField: 'updated_at',
                sizePerPage: perPage,
                per_page: perPage,
                sort_by: 'updated_at',
                sort_order: 'desc'
            })
        }
    }, [paymentStatus]);

    // Initial load with default date range
    useEffect(() => {
        if (dateFilter && dateFilter.length === 2) {
            const newState = {
                start_date: moment(dateFilter[0]).format('YYYY-MM-DD'),
                end_date: moment(dateFilter[1]).format('YYYY-MM-DD'),
                page: 1,
                sortOrder: 'desc',
                sortField: 'updated_at',
                sizePerPage: perPage,
                per_page: perPage,
                sort_by: 'updated_at',
                sort_order: 'desc'
            };
            setTableState(newState);
            loadTransactions(newState);
        }
    }, []); // Empty dependency array to run only on mount

    useEffect(() => {
        if (timeFilter || dateFilter || selectedPartnerType) {
            const newState = { ...tableState };

            if (timeFilter) {
                newState.start_time = timeFilter[0];
                newState.end_time = timeFilter[1];
            }

            if (dateFilter) {
                // Format dates to ISO string but only take the date part
                newState.start_date = moment(dateFilter[0]).format('YYYY-MM-DD')
                newState.end_date = moment(dateFilter[1]).format('YYYY-MM-DD')
            }

            // Reset to page 1 when filters change
            newState.page = 1;

            // Update table state first
            setTableState(newState);
            // Then load transactions with new state
            loadTransactions(newState);
            setPage(1);
        }
    }, [timeFilter, dateFilter, selectedPartnerType]);

    const handlePartnerTypeChange = (selectedOption) => {
        setSelectedPartnerType(selectedOption.value);
    };

    const overlay = overlayFactory({
        spinner: true,
        styles: {
            overlay: (base) => ({
                ...base,
                background: 'rgba(0, 0, 0, 0.77)', // dark background overlay
                zIndex: 9999,
            }),
            spinner: (base) => ({
                ...base,              // center horizontally
                borderTopColor: '#D61B44', // change spinner color
                width: '3rem',
                height: '3rem'
            }),
        },
    });

    return (
        <div className="">
            <div>
                <p className="fs-22 fw-bold">Transaction</p>
                <div className="d-flex flex-row flex-wrap mb-4 gap-3">
                    <div className={`filter-pill ${(activeFilter === 'All' || !activeFilter) ? 'active' : ''}`} onClick={() => setPaymentStatus("All")}>All</div>
                    <button className={`filter-pill ${activeFilter === 'paid' ? 'active' : ''}`} onClick={() => setPaymentStatus("paid")}>Succeeded</button>
                    <button className={`filter-pill ${activeFilter === 'unpaid' ? 'active' : ''}`} onClick={() => setPaymentStatus("unpaid")}>Unpaid</button>
                    <button className={`filter-pill ${activeFilter === 'cancelled' ? 'active' : ''}`} onClick={() => setPaymentStatus("cancelled")}>Cancelled</button>
                    <button className={`filter-pill ${activeFilter === 'draft' ? 'active' : ''}`} onClick={() => setPaymentStatus("draft")}>Draft</button>
                </div>
                <div className="mb-4 d-flex gap-3 align-items-center">
                    <div className="d-flex gap-2 justify-content-center align-items-center">
                        <span>Time:</span>
                        <DateRangePicker
                            ranges={["Today"]}
                            format="HH:mm:ss"
                            onChange={(e) => {
                                if (e === null) {
                                    setTimeFilter(null);
                                    const newState = { ...tableState };
                                    delete newState.start_time;
                                    delete newState.end_time;
                                    setTableState(newState);
                                    loadTransactions(newState);
                                    return;
                                }

                                const formatTime = (date) => {
                                    const hours = date.getHours().toString().padStart(2, '0');
                                    const minutes = date.getMinutes().toString().padStart(2, '0');
                                    const seconds = date.getSeconds().toString().padStart(2, '0');
                                    return `${hours}:${minutes}:${seconds}`;
                                };

                                const start = formatTime(e[0]);
                                const end = formatTime(e[1]);
                                setTimeFilter([start, end]);
                            }}
                        />
                    </div>
                    <div className="d-flex gap-2 justify-content-center align-items-center">
                        <span>Date:</span>
                        <DateRangePicker
                            value={dateFilter}
                            onChange={(e) => {
                                if (e === null) {
                                    setDateFilter(null);
                                    const newState = { ...tableState };
                                    delete newState.start_date;
                                    delete newState.end_date;
                                    setTableState(newState);
                                    loadTransactions(newState);
                                    return;
                                }

                                // Create new Date objects to avoid mutating the original dates
                                const startDate = new Date(e[0]);
                                const endDate = new Date(e[1]);
                                setDateFilter([startDate, endDate]);
                            }}
                        />
                    </div>
                    <div className="d-flex gap-2 justify-content-center align-items-center">
                        <span>Partner Type:</span>
                        <Select
                            options={user?.parent_branch_id && user?.branch_id != user?.parent_branch_id ? partnerTypeOptions.filter(item => item.value === user?.branch?.partner_type) : partnerTypeOptions}
                            value={partnerTypeOptions.find(item => item.value === selectedPartnerType)}
                            onChange={handlePartnerTypeChange}
                        />
                    </div>
                </div>
                <div className="d-flex flex-row flex-wrap mb-4 gap-5  ">
                    <div className="flex-fill ">
                        <StatsCard title="Total Transaction" amount={salesData?.total_sale || 0} />
                    </div>
                    <div className="flex-fill">
                        <StatsCard title="This Week" amount={salesData?.weekly_sale || 0} />
                    </div>
                    <div className="flex-fill">
                        <StatsCard title="This Month" amount={salesData?.monthly_sale || 0} />
                    </div>

                </div>
            </div>
            <div className="body table-responsive- user-table px-2" style={{ overflowX: 'unset' }}>
                <BootstrapTable
                    bootstrap4={true}
                    loading={loading}
                    headerWrapperClasses="thead-light"
                    keyField='id' data={transactions} columns={columns}
                    pagination={paginationFactory({
                        pageListRenderer,
                        hideSizePerPage: true,
                        page: page,
                        sizePerPage: perPage,
                        totalSize: total,
                    })}
                    remote={{
                        pagination: true,
                        filter: true,
                        sort: true
                    }}
                    filter={filterFactory()}
                    overlay={overlay}
                    filterPosition="top"
                    noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                    defaultSorted={[{
                        dataField: 'updated_at',
                        order: 'desc'
                    }]}
                    onTableChange={onTableChange}
                />
            </div>
        </div >
    )


}
export default Transaction;  