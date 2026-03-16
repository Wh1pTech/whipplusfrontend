'use client';

import { useEffect, useState, useMemo, useCallback } from "react";
import { usePathname } from "next/navigation";
import Router from 'next/router';
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { confirmAlert } from 'react-confirm-alert';
import moment from "moment";

// --- Library Imports ---
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';

// --- Actions & Constants ---
import { deleteTransactionsAction, permanentDeleteTransactionsAction, SyncDraftOrderAction, ViewTransactionsAction } from "@/components/actions";
import { paymentTypeOptions, ROLE, partnerTypeOptions } from "@/components/constants/AppConstant";
import canAccess from "@/components/store/can";

// --- Components ---
import PaymentFilters from "@/components/common/PaymentFilters";
import TransactionFilters from "@/components/common/TransactionFilters";
import TransactionActions from "@/components/common/TransactionActions";
import CustomPagination from "@/components/common/CustomPagination";
import StatsCard from "@/components/cards/StatsCard";

const INITIAL_PAGE_SIZE = 20;

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'
    }),
};


export default function Transaction() {
    // --- State ---
    const user = useSelector(state => state.data.user);
    const pathName = usePathname();

    const [transactions, setTransactions] = useState([]);
    const [salesData, setSalesData] = useState({});
    const [loading, setLoading] = useState(true);
    const [disabled, setDisabled] = useState(false);

    // Pagination & Table State
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [currentParams, setCurrentParams] = useState({
        page: 1,
        per_page: INITIAL_PAGE_SIZE,
        sort_by: 'created_at',
        sort_order: 'desc'
    });

    // Filters
    const [paymentStatus, setPaymentStatus] = useState("All");
    const [activeFilter, setActiveFilter] = useState("All");
    const [timeFilter, setTimeFilter] = useState(null);
    const [dateFilter, setDateFilter] = useState([
        moment().subtract(7, 'days').startOf('day').toDate(),
        moment().endOf('day').toDate()
    ]);
    const [selectedPartnerType, setSelectedPartnerType] = useState(
        user?.parent_branch_id
            ? partnerTypeOptions.find(item => item.value === user?.branch?.partner_type)?.value
            : partnerTypeOptions[0]?.value
    );

    // --- 1. Centralized Data Fetching ---

    const fetchTransactions = useCallback((params) => {
        setLoading(true);
        setDisabled(true);

        // Build API params
        const apiParams = { ...params };

        // Add filter parameters
        if (params.filters?.tracking_number?.filterVal) {
            apiParams.tracking_number = params.filters.tracking_number.filterVal;
        }
        if (params.filters?.customer_name?.filterVal) {
            apiParams.customer_name = params.filters.customer_name.filterVal;
        }
        if (params.filters?.order_number?.filterVal) {
            apiParams.order_number = params.filters.order_number.filterVal;
        }

        // Handle sorting
        if (params.sortField === 'created_at') {
            apiParams.sort_by = 'created_at';
            apiParams.sort_order = params.sortOrder;
        } else if (params.sortField === 'amount') {
            apiParams.sort_by = 'amount';
            apiParams.sort_order = params.sortOrder;
        }

        ViewTransactionsAction(apiParams, (response) => {
            if (response?.data) {
                setTransactions(response.data.data || []);
                setTotal(response.data.total || 0);
                setSalesData(response || {});
                // Use API's current_page to stay in sync with server
                setPage(response.data.current_page || params?.page || 1);
            }
            setLoading(false);
            setDisabled(false);
        });
    }, []);

    // --- 2. Filter Synchronization (The "Brain") ---
    // Instead of multiple useEffects triggering fetches, we construct the params here.

    useEffect(() => {
        // 1. Build Base Params
        const apiParams = {
            ...currentParams,
            page: 1, // Always reset to page 1 when external filters change
            partner_type: selectedPartnerType || '',
            status: paymentStatus === "All" ? "" : paymentStatus
        };

        // 2. Add Date/Time
        if (dateFilter?.length === 2) {
            apiParams.start_date = moment(dateFilter[0]).format('YYYY-MM-DD');
            apiParams.end_date = moment(dateFilter[1]).format('YYYY-MM-DD');
        }
        if (timeFilter) {
            apiParams.start_time = timeFilter[0];
            apiParams.end_time = timeFilter[1];
        }

        // 3. Update State & Fetch
        setActiveFilter(paymentStatus);
        setCurrentParams(prev => ({ ...prev, ...apiParams }));
        setPage(1);
        fetchTransactions(apiParams);

    }, [paymentStatus, selectedPartnerType, dateFilter, timeFilter, fetchTransactions]);

    // Initial load with default date range
    useEffect(() => {
        if (dateFilter && dateFilter.length === 2) {
            const newState = {
                start_date: moment(dateFilter[0]).format('YYYY-MM-DD'),
                end_date: moment(dateFilter[1]).format('YYYY-MM-DD'),
                page: 1,
                sortOrder: 'desc',
                sortField: 'created_at',
                sizePerPage: INITIAL_PAGE_SIZE,
                per_page: INITIAL_PAGE_SIZE,
                sort_by: 'created_at',
                sort_order: 'desc'
            };
            setCurrentParams(newState);
        }
    }, []); // Empty dependency array to run only on mount

    // --- 3. Table Change Handler (Pagination, Sorting, Internal Filters) ---

    const handleTableChange = (type, newState) => {
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1;
        }

        const newParams = { ...currentParams };

        // Handle Pagination
        newParams.page = newState.page || 1;
        newParams.per_page = newState.sizePerPage || INITIAL_PAGE_SIZE;

        // Handle Sorting
        if (newState.sortField) {
            newParams.sort_by = newState.sortField;
            newParams.sort_order = newState.sortOrder;
            newParams.sortField = newState.sortField;
            newParams.sortOrder = newState.sortOrder;
        }

        // Handle Column Filters
        if (type === 'filter') {
            newParams.page = 1; // Reset page on filter
            newParams.filters = newState.filters;
        }

        setPage(newParams.page);
        setCurrentParams(newParams);
        fetchTransactions(newParams);
    };


    // --- 4. Actions ---

    const handleAction = (actionType, row) => {
        if (disabled) return;
        setDisabled(true);

        const actions = {
            cancel: {
                method: deleteTransactionsAction,
                title: 'Cancel Order',
                msg: 'Are you sure you want to cancel this order?'
            },
            delete: {
                method: permanentDeleteTransactionsAction,
                title: 'Delete Order',
                msg: 'Are you sure you want to permanently delete this order?'
            },
            draftCheckout: {
                method: SyncDraftOrderAction,
                payload: { order_id: row.order_id },
                skipConfirm: true
            }
        };

        const config = actions[actionType];

        const execute = () => {
            config.method(config.payload || row.id, (response) => {
                setDisabled(false);
                if (response) {
                    if (actionType === 'draftCheckout') {
                        pathName?.match('/logistics')
                            ? Router.push('/logistics/menu')
                            : Router.push('/dashboard');
                    } else {
                        fetchTransactions(currentParams); // Refresh table
                    }
                }
            });
        };

        if (config.skipConfirm) {
            if (user?.role === ROLE.SUPERADMIN) {
                toast.error("Superadmin cannot checkout draft order");
                setDisabled(false);
                return;
            }
            execute();
        } else {
            confirmAlert({
                title: config.title,
                message: config.msg,
                buttons: [
                    { label: 'Yes', onClick: execute },
                    { label: 'No', onClick: () => setDisabled(false) }
                ]
            });
        }
    };

    const formatOrderType = (str) => {
        if (!str) return '';
        return str
            .split('_')
            .map(word =>
                // Check if the word is 'rts' (case-insensitive check is safer)
                word.toLowerCase() === 'rts'
                    ? 'RTS'
                    : word.charAt(0).toUpperCase() + word.slice(1)
            )
            .join(' ');                     // Join with space: "New Order"
    };

    // --- 5. Column Definitions (Memoized) ---

    const columns = useMemo(() => [
        {
            dataField: 'id',
            text: '#',
            formatter: (_, _i, index) => (page - 1) * INITIAL_PAGE_SIZE + (index + 1)
        },
        {
            dataField: 'order_type',
            text: 'Order Type',
            formatter: (_, row) => formatOrderType(row?.order?.order_type)
        },
        {
            dataField: 'order_number',
            text: 'Order Number',
            filter: textFilter({ placeholder: 'Search order...', className: 'form-control form-control-sm' }),
            formatter: (_, row) => row?.order?.order_number
        },
        {
            dataField: 'tracking_number',
            text: 'Tracking Number',
            filter: textFilter({ placeholder: 'Search tracking...', className: 'form-control form-control-sm' }),
            formatter: (_, row) => {
                if (row?.status === 'draft') return 'Draft';
                if (row?.status === 'unpaid') return 'Unpaid';
                return row?.order?.ninja_order_id;
            }
        },
        {
            dataField: 'amount',
            text: 'Amount',
            sort: true,
            formatter: (_, row) => `RM ${row?.amount}`
        },
        {
            dataField: 'payment_method',
            text: 'Payment Method',
            width: '100px',
            formatter: (_, row) => {
                if (row?.status === 'draft') return 'N/A';
                if (row?.status === 'unpaid') return 'Unpaid';
                return paymentTypeOptions.find(opt => opt.value == row?.payment_method)?.label || 'N/A';
            },
            filter: selectFilter({
                options: [{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')].reduce((acc, option) => {
                    acc[option.value] = option.label;
                    return acc;
                }, {}),
            })
        },
        {
            dataField: 'customer_name',
            text: 'Customer Name',
            filter: textFilter({ placeholder: 'Search customer...', className: 'form-control form-control-sm' }),
            formatter: (_, row) => row?.customeraddressshipping_name || ""
        },
        {
            dataField: 'payment_method_amount',
            text: 'COD',
            formatter: (_, row) => parseFloat(row?.order?.payment_method_amount) > 0 ? "Yes" : "No"
        },
        {
            dataField: 'store_id',
            text: 'Store Id',
            formatter: (_, row) => row?.branch?.store_id ?? "N/A"
        },
        {
            dataField: 'ninja_van_status',
            text: 'Ninja Van Status',
            formatter: (_, row) => row?.order?.ninja_van_status || "N/A"
        },
        {
            dataField: 'service_type',
            text: 'Service Type',
            formatter: (_, row) => {
                const type = row?.order?.receiving_address?.service_provider;
                return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Ninjavan";
            }
        },
        {
            dataField: 'created_at',
            text: 'Date',
            sort: true,
            formatter: (_, row) => moment(row?.created_at).format('DD/MM/YYYY'),
            sortFunc: (a, b, order) => {
                if (order === 'asc') {
                    return new Date(a) - new Date(b);
                }
                return new Date(b) - new Date(a);
            }
        },
        {
            text: 'Action',
            dataField: 'action',
            formatter: (_, row) => (
                <TransactionActions
                    row={row}
                    user={user}
                    canAccess={canAccess}
                    disabled={disabled}
                    pathName={pathName}
                    handleCancelOrder={() => handleAction('cancel', row)}
                    handleDeleteOrder={() => handleAction('delete', row)}
                    handleDraftStatusChange={() => handleAction('draftCheckout', row)}
                />
            )
        }
    ], [page, disabled, user, pathName]);

    // --- 6. Pagination Renderer ---

    // const pageListRenderer = ({ pages, onPageChange }) => {
    //     let pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');
    //     const currentPage = pages.find(p => p?.active)?.page;
    //     const totalPages = Math.ceil(total / INITIAL_PAGE_SIZE);

    //     const renderPages = () => {
    //         if (totalPages > 3 && pageWithoutIndication) {
    //             pageWithoutIndication?.splice(Math.floor(pageWithoutIndication?.length / 2), 0, {
    //                 page: null, active: false, disabled: true, title: '...'
    //             });
    //         }

    //         return pageWithoutIndication.map((p, index) => (
    //             <button
    //                 key={index}
    //                 style={{
    //                     backgroundColor: p?.active ? '#FFD6DF' : '',
    //                 }}
    //                 className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
    //                 onClick={() => onPageChange(p.page)}
    //                 disabled={p.disabled}
    //             >
    //                 {p.title}
    //             </button>
    //         ));
    //     };

    //     return (
    //         <table className=''>
    //             <tbody>
    //                 <tr className="d-flex justify-content-between p-2 align-items-center">
    //                     <td>
    //                         <button
    //                             className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
    //                             onClick={() => {
    //                                 let num = pages.find(p => p?.active)?.page;
    //                                 if (num > 1) onPageChange(num - 1);
    //                             }}
    //                             disabled={currentPage === 1}
    //                         >
    //                             <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    //                                 <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    //                             </svg>
    //                             Previous
    //                         </button>
    //                     </td>
    //                     <td>
    //                         <div className="mx-3">
    //                             {renderPages()}
    //                         </div>
    //                     </td>
    //                     <td>
    //                         <button
    //                             className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
    //                             onClick={() => {
    //                                 let num = pages.find(p => p.active)?.page;
    //                                 if (num < totalPages) onPageChange(num + 1);
    //                             }}
    //                             disabled={currentPage === totalPages}
    //                         >
    //                             Next
    //                             <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    //                                 <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    //                             </svg>
    //                         </button>
    //                     </td>
    //                 </tr>
    //             </tbody>
    //         </table>
    //     );
    // };

    const overlay = overlayFactory({
        spinner: true,
        styles: {
            overlay: (base) => ({
                ...base,
                background: 'rgba(0, 0, 0, 0.77)',
                zIndex: 9999,
            }),
            spinner: (base) => ({
                ...base,
                borderTopColor: '#D61B44',
                width: '3rem',
                height: '3rem'
            }),
        },
    });

    // --- 7. Stats Cards Configuration ---
    // 1. Define the data structure (Easy to add more cards later)
    const statItems = [
        { title: "Total Transaction", value: salesData?.total_sale },
        { title: "This Week", value: salesData?.weekly_sale },
        { title: "This Month", value: salesData?.monthly_sale },
    ];

    // --- 8. Render ---

    return (
        <div className="">
            <div>
                <p className="fs-22 fw-bold">Transaction</p>
                <PaymentFilters activeFilter={activeFilter} setPaymentStatus={setPaymentStatus} />

                <TransactionFilters
                    user={user}
                    tableState={currentParams}
                    setTableState={setCurrentParams}
                    loadTransactions={fetchTransactions}
                    dateFilter={dateFilter}
                    setDateFilter={setDateFilter}
                    setTimeFilter={setTimeFilter}
                    partnerTypeOptions={partnerTypeOptions}
                    selectedPartnerType={selectedPartnerType}
                    handlePartnerTypeChange={(opt) => setSelectedPartnerType(opt.value)}
                    customStyles={customStyles}
                />

                {/* Stats Cards */}
                {/* 2. Use Bootstrap Grid (row) instead of Flexbox */}
                {/* 'g-4' adds consistent spacing between columns (horizontal & vertical) */}
                {loading ? (
                    // Skeleton Loader for Stats Cards
                    <div className="row g-4 mb-4">
                        {[1, 2, 3].map((index) => (
                            <div key={index} className="col-12 col-md-4">
                                <div className="card border-0 bg-body-secondary shadow-sm h-100">
                                    <div className="card-body p-4">
                                        <div className="d-flex align-items-center">
                                            <div className="placeholder-glow">
                                                <span className="placeholder rounded-circle bg-secondary me-3" style={{ width: '45px', height: '45px' }}></span>
                                            </div>
                                            <div className="flex-grow-1">
                                                <div className="placeholder-glow">
                                                    <span className="placeholder col-7 bg-secondary mb-2 d-block" style={{ height: '16px' }}></span>
                                                    <span className="placeholder col-5 bg-secondary" style={{ height: '24px' }}></span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="row g-4 mb-4">
                        {statItems.map((item, index) => (
                            // 'col-md-4' ensures 3 equal columns on desktop, stacking on mobile
                            <div key={index} className="col-12 col-md-4">
                                <StatsCard
                                    title={item.title}
                                    amount={item.value || 0}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="body table-responsive user-table px-2" style={{ overflowX: 'unset' }}>
                <BootstrapTable
                    bootstrap4={true}
                    loading={loading}
                    headerWrapperClasses="thead-light"
                    keyField='id'
                    data={transactions}
                    columns={columns}
                    pagination={paginationFactory({
                        pageListRenderer: CustomPagination,
                        hideSizePerPage: true,
                        page: page,
                        sizePerPage: INITIAL_PAGE_SIZE,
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
                    noDataIndication={() => <p className="fw-bold fs-22 mb-0 text-center py-4">No data found</p>}
                    defaultSorted={[{
                        dataField: 'created_at',
                        order: 'desc'
                    }]}
                    onTableChange={handleTableChange}
                />
            </div>
        </div>
    );
}
