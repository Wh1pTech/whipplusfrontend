'use client';

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/router";
import Router from 'next/router';
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { confirmAlert } from 'react-confirm-alert';
import moment from "moment";

import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';

import { deleteTransactionsAction, permanentDeleteTransactionsAction, SyncDraftOrderAction, ViewTransactionsAction } from "@/components/actions";
import { paymentTypeOptions, ROLE, partnerTypeOptions } from "@/components/constants/AppConstant";
import canAccess from "@/components/store/can";

import PaymentFilters from "@/components/common/PaymentFilters";
import TransactionFilters from "@/components/common/TransactionFilters";
import TransactionActions from "@/components/common/TransactionActions";
import CustomPagination from "@/components/common/CustomPagination";
import StatsCard from "@/components/cards/StatsCard";
import LogisticsTransactionToolbar from "@/components/views/transactions/LogisticsTransactionToolbar";
import LogisticsKpiCard from "@/components/views/transactions/LogisticsKpiCard";

const DEFAULT_PAGE_SIZE = 20;

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'
    }),
};

export default function Transaction() {
    const user = useSelector(state => state.data.user);
    const pathName = usePathname();
    const router = useRouter();
    const isLogisticsTx = router.pathname === '/logistics/transaction';

    const [transactions, setTransactions] = useState([]);
    const [salesData, setSalesData] = useState({});
    const [loading, setLoading] = useState(true);
    const [disabled, setDisabled] = useState(false);

    // Pagination & Table State
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(DEFAULT_PAGE_SIZE);
    const [currentParams, setCurrentParams] = useState({
        page: 1,
        per_page: DEFAULT_PAGE_SIZE,
        sort_by: 'created_at',
        sort_order: 'desc'
    });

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
    const [searchQuery, setSearchQuery] = useState('');
    const [searchDebounced, setSearchDebounced] = useState('');
    const [searchFieldType, setSearchFieldType] = useState('order');
    const [toolbarPaymentMethod, setToolbarPaymentMethod] = useState('');
    const [deliveryType, setDeliveryType] = useState('');

    const currentParamsRef = useRef(currentParams);
    useEffect(() => {
        currentParamsRef.current = currentParams;
    }, [currentParams]);

    useEffect(() => {
        const t = setTimeout(() => setSearchDebounced(searchQuery), 400);
        return () => clearTimeout(t);
    }, [searchQuery]);

    useEffect(() => {
        if (router.isReady && isLogisticsTx) {
            setPerPage(10);
        }
    }, [router.isReady, isLogisticsTx]);

    const fetchTransactions = useCallback((params) => {
        setLoading(true);
        setDisabled(true);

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

        apiParams.per_page = params.per_page ?? perPage;

        if (isLogisticsTx) {
            delete apiParams.order_number;
            delete apiParams.tracking_number;
            delete apiParams.customer_name;
            const q = searchDebounced?.trim();
            if (q) {
                if (searchFieldType === 'order') apiParams.order_number = q;
                else if (searchFieldType === 'tracking') apiParams.tracking_number = q;
                else if (searchFieldType === 'customer') apiParams.customer_name = q;
            }
            const filters = { ...(params.filters || {}) };
            if (toolbarPaymentMethod) {
                filters.payment_method = { filterVal: toolbarPaymentMethod };
            } else {
                delete filters.payment_method;
            }
            apiParams.filters = filters;
        } else {
            if (params.filters?.tracking_number?.filterVal) {
                apiParams.tracking_number = params.filters.tracking_number.filterVal;
            }
            if (params.filters?.customer_name?.filterVal) {
                apiParams.customer_name = params.filters.customer_name.filterVal;
            }
            if (params.filters?.order_number?.filterVal) {
                apiParams.order_number = params.filters.order_number.filterVal;
            }
        }

        if (params.sortField === 'created_at') {
            apiParams.sort_by = 'created_at';
            apiParams.sort_order = params.sortOrder;
        } else if (params.sortField === 'amount') {
            apiParams.sort_by = 'amount';
            apiParams.sort_order = params.sortOrder;
        } else if (params.sort_by) {
            apiParams.sort_by = params.sort_by;
            apiParams.sort_order = params.sort_order;
        }

        ViewTransactionsAction(apiParams, (response) => {
            if (response?.data) {
                setTransactions(response.data.data || []);
                setTotal(response.data.total || 0);
                setSalesData(response || {});
                setPage(response.data.current_page || params?.page || 1);
            }
            setLoading(false);
            setDisabled(false);
        });
    }, [isLogisticsTx, perPage, searchDebounced, searchFieldType, toolbarPaymentMethod]);

    // --- 2. Filter Synchronization (The "Brain") ---
    // Instead of multiple useEffects triggering fetches, we construct the params here.

    const fetchTransactionsRef = useRef(fetchTransactions);
    useEffect(() => {
        fetchTransactionsRef.current = fetchTransactions;
    }, [fetchTransactions]);

    useEffect(() => {
        const prev = currentParamsRef.current;
        const apiParams = {
            ...prev,
            page: 1,
            per_page: perPage,
            partner_type: selectedPartnerType || '',
            status: paymentStatus === "All" ? "" : paymentStatus
        };

        if (dateFilter?.length === 2) {
            apiParams.start_date = moment(dateFilter[0]).format('YYYY-MM-DD');
            apiParams.end_date = moment(dateFilter[1]).format('YYYY-MM-DD');
        } else {
            delete apiParams.start_date;
            delete apiParams.end_date;
        }
        if (timeFilter) {
            apiParams.start_time = timeFilter[0];
            apiParams.end_time = timeFilter[1];
        } else {
            delete apiParams.start_time;
            delete apiParams.end_time;
        }

        if (isLogisticsTx) {
            apiParams.filters = {};
        }

        setActiveFilter(paymentStatus);
        setCurrentParams(apiParams);
        setPage(1);
        fetchTransactionsRef.current(apiParams);
    }, [paymentStatus, selectedPartnerType, dateFilter, timeFilter, perPage, searchDebounced, searchFieldType, toolbarPaymentMethod, isLogisticsTx]);

    // Initial load with default date range
    useEffect(() => {
        if (dateFilter && dateFilter.length === 2) {
            const newState = {
                start_date: moment(dateFilter[0]).format('YYYY-MM-DD'),
                end_date: moment(dateFilter[1]).format('YYYY-MM-DD'),
                page: 1,
                sortOrder: 'desc',
                sortField: 'created_at',
                sizePerPage: DEFAULT_PAGE_SIZE,
                per_page: DEFAULT_PAGE_SIZE,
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

        newParams.page = newState.page || 1;
        newParams.per_page = newState.sizePerPage || perPage;
        if (newState.sizePerPage) {
            setPerPage(newState.sizePerPage);
        }

        if (newState.sortField) {
            newParams.sort_by = newState.sortField;
            newParams.sort_order = newState.sortOrder;
            newParams.sortField = newState.sortField;
            newParams.sortOrder = newState.sortOrder;
        }

        if (type === 'filter') {
            newParams.page = 1;
            newParams.filters = newState.filters;
        }

        setPage(newParams.page);
        setCurrentParams(newParams);
        fetchTransactions(newParams);
    };

    const handleLogisticsReset = () => {
        setPaymentStatus('All');
        setTimeFilter(null);
        setDateFilter([
            moment().subtract(7, 'days').startOf('day').toDate(),
            moment().endOf('day').toDate()
        ]);
        setSelectedPartnerType(
            user?.parent_branch_id
                ? partnerTypeOptions.find(item => item.value === user?.branch?.partner_type)?.value
                : partnerTypeOptions[0]?.value
        );
        setSearchQuery('');
        setSearchDebounced('');
        setSearchFieldType('order');
        setToolbarPaymentMethod('');
        setDeliveryType('');
        setPerPage(10);
    };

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
                        fetchTransactions(currentParams);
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

    // const columns = useMemo(() => [
    //     {
    //         dataField: 'id',
    //         text: '#',
    //         formatter: (_, _i, index) => (page - 1) * INITIAL_PAGE_SIZE + (index + 1)
    //     },
    //     {
    //         dataField: 'order_type',
    //         text: 'Order Type',
    //         formatter: (_, row) => formatOrderType(row?.order?.order_type)
    //     },
    //     {
    //         dataField: 'order_number',
    //         text: 'Order Number',
    //         filter: textFilter({ placeholder: 'Search order...', className: 'form-control form-control-sm' }),
    //         formatter: (_, row) => row?.order?.order_number
    //     },
    //     {
    //         dataField: 'tracking_number',
    //         text: 'Tracking Number',
    //         filter: textFilter({ placeholder: 'Search tracking...', className: 'form-control form-control-sm' }),
    //         formatter: (_, row) => {
    //             if (row?.status === 'draft') return 'Draft';
    //             if (row?.status === 'unpaid') return 'Unpaid';
    //             return row?.order?.ninja_order_id;
    //         }
    //     },
    //     {
    //         dataField: 'amount',
    //         text: 'Amount',
    //         sort: true,
    //         formatter: (_, row) => `RM ${row?.amount}`
    //     },
    //     {
    //         dataField: 'payment_method',
    //         text: 'Payment Method',
    //         width: '100px',
    //         formatter: (_, row) => {
    //             if (row?.status === 'draft') return 'N/A';
    //             if (row?.status === 'unpaid') return 'Unpaid';
    //             return paymentTypeOptions.find(opt => opt.value == row?.payment_method)?.label || 'N/A';
    //         },
    //         filter: selectFilter({
    //             options: [{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')].reduce((acc, option) => {
    //                 acc[option.value] = option.label;
    //                 return acc;
    //             }, {}),
    //         })
    //     },
    //     {
    //         dataField: 'customer_name',
    //         text: 'Customer Name',
    //         filter: textFilter({ placeholder: 'Search customer...', className: 'form-control form-control-sm' }),
    //         formatter: (_, row) => row?.customeraddressshipping_name || ""
    //     },
    //     {
    //         dataField: 'payment_method_amount',
    //         text: 'COD',
    //         formatter: (_, row) => parseFloat(row?.order?.payment_method_amount) > 0 ? "Yes" : "No"
    //     },
    //     {
    //         dataField: 'store_id',
    //         text: 'Store Id',
    //         formatter: (_, row) => row?.branch?.store_id ?? "N/A"
    //     },
    //     {
    //         dataField: 'ninja_van_status',
    //         text: 'Ninja Van Status',
    //         formatter: (_, row) => row?.order?.ninja_van_status || "N/A"
    //     },
    //     {
    //         dataField: 'service_type',
    //         text: 'Service Type',
    //         formatter: (_, row) => {
    //             const type = row?.order?.receiving_address?.service_provider;
    //             return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Ninjavan";
    //         }
    //     },
    //     {
    //         dataField: 'created_at',
    //         text: 'Date',
    //         sort: true,
    //         formatter: (_, row) => moment(row?.created_at).format('DD/MM/YYYY'),
    //         sortFunc: (a, b, order) => {
    //             if (order === 'asc') {
    //                 return new Date(a) - new Date(b);
    //             }
    //             return new Date(b) - new Date(a);
    //         }
    //     },
    //     {
    //         text: 'Action',
    //         dataField: 'action',
    //         formatter: (_, row) => (
    //             <TransactionActions
    //                 row={row}
    //                 user={user}
    //                 canAccess={canAccess}
    //                 disabled={disabled}
    //                 pathName={pathName}
    //                 handleCancelOrder={() => handleAction('cancel', row)}
    //                 handleDeleteOrder={() => handleAction('delete', row)}
    //                 handleDraftStatusChange={() => handleAction('draftCheckout', row)}
    //             />
    //         )
    //     }
    // ]);

    const paymentBreakdown = useMemo(() => {
        const acc = { cash: 0, card: 0, ewallet: 0, cod: 0 };
        transactions.forEach((row) => {
            const amt = parseFloat(row?.amount) || 0;
            const pm = String(row?.payment_method || '').toLowerCase();
            if (row?.status === 'draft' || row?.status === 'unpaid') return;
            if (['cash'].includes(pm)) acc.cash += amt;
            else if (['card', 'stripe'].includes(pm)) acc.card += amt;
            else if (['e_wallet', 'wallet'].includes(pm)) acc.ewallet += amt;
            else if (['cod', 'cashondelivery'].includes(pm)) acc.cod += amt;
        });
        return acc;
    }, [transactions]);

    const paymentFilterOptions = useMemo(() => (
        [{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')].reduce((acc, option) => {
            acc[option.value] = option.label;
            return acc;
        }, {})
    ), []);

    const columns = useMemo(() => {
        const sortIcon = isLogisticsTx ? 'ltx-sort-icon' : '';
        const base = [
            {
                dataField: 'id',
                text: '#',
                formatter: (_, _i, index) => (page - 1) * perPage + (index + 1)
            },
            {
                dataField: 'order_type',
                text: 'Order Type',
                formatter: (_, row) => formatOrderType(row?.order?.order_type)
            },
            {
                dataField: 'order_number',
                text: 'Order Number',
                ...(isLogisticsTx ? {} : { filter: textFilter({ placeholder: 'Search order...', className: 'form-control form-control-sm' }) }),
                formatter: (_, row) => row?.order?.order_number
            },
            {
                dataField: 'tracking_number',
                text: 'Tracking Number',
                ...(isLogisticsTx ? {} : { filter: textFilter({ placeholder: 'Search tracking...', className: 'form-control form-control-sm' }) }),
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
                headerFormatter: (col) => (
                    <span>
                        {col.text}{' '}
                        <i className={`bi bi-arrow-down-up ${sortIcon}`} style={!isLogisticsTx ? { opacity: 0.5, fontSize: '0.75rem' } : undefined} aria-hidden="true" />
                    </span>
                ),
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
                ...(isLogisticsTx ? {} : {
                    filter: selectFilter({
                        options: paymentFilterOptions,
                    })
                })
            },
            {
                dataField: 'customer_name',
                text: 'Customer Name',
                ...(isLogisticsTx ? {} : { filter: textFilter({ placeholder: 'Search customer...', className: 'form-control form-control-sm' }) }),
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
                dataField: 'created_at',
                text: 'Date',
                sort: true,
                headerFormatter: (col) => (
                    <span>
                        {col.text}{' '}
                        <i className={`bi bi-arrow-down-up ${sortIcon}`} style={!isLogisticsTx ? { opacity: 0.5, fontSize: '0.75rem' } : undefined} aria-hidden="true" />
                    </span>
                ),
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
        ];
        return base;
    }, [page, disabled, user, pathName, isLogisticsTx, perPage, paymentFilterOptions]);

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

    const statItemsDefault = [
        { title: "Total Transaction", value: salesData?.total_sale },
        { title: "This Week", value: salesData?.weekly_sale },
        { title: "This Month", value: salesData?.monthly_sale },
    ];

    const statItemsLogistics = [
        { title: "Total Transaction", value: salesData?.total_sale },
        { title: "Today's Transaction", value: salesData?.todays_sale },
        { title: "This Week", value: salesData?.weekly_sale },
        { title: "This Month", value: salesData?.monthly_sale },
        { title: "Cash", value: paymentBreakdown.cash },
        { title: "Card", value: paymentBreakdown.card },
        { title: "E-Wallet", value: paymentBreakdown.ewallet },
        { title: "COD", value: paymentBreakdown.cod },
    ];

    const pageListRenderer = (props) => (
        <CustomPagination
            {...props}
            compact={isLogisticsTx}
            variant={isLogisticsTx ? 'logistics' : 'default'}
        />
    );

    const inner = (
        <>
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
                {isLogisticsTx ? (
                    <div className="ltx-title-bar">
                        <p className="ltx-title">Transaction</p>
                    </div>
                ) : (
                    <p className="fs-22 fw-bold">Transaction</p>
                )}

                {isLogisticsTx ? (
                    <LogisticsTransactionToolbar
                        user={user}
                        dateFilter={dateFilter}
                        setDateFilter={setDateFilter}
                        setTimeFilter={setTimeFilter}
                        partnerTypeOptions={partnerTypeOptions}
                        selectedPartnerType={selectedPartnerType}
                        handlePartnerTypeChange={(opt) => setSelectedPartnerType(opt?.value)}
                        customStyles={customStyles}
                        paymentStatus={paymentStatus}
                        setPaymentStatus={setPaymentStatus}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        searchFieldType={searchFieldType}
                        setSearchFieldType={setSearchFieldType}
                        toolbarPaymentMethod={toolbarPaymentMethod}
                        setToolbarPaymentMethod={setToolbarPaymentMethod}
                        deliveryType={deliveryType}
                        setDeliveryType={setDeliveryType}
                        perPage={perPage}
                        setPerPage={setPerPage}
                        onReset={handleLogisticsReset}
                    />
                ) : (
                    <>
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
                    </>
                )}

                {
                    loading ? (
                        isLogisticsTx ? (
                            <div className="ltx-kpi-grid mb-4">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
                                    <div key={index} className="ltx-kpi-card">
                                        <div className="placeholder-glow">
                                            <span className="placeholder col-8 bg-secondary mb-3 d-block" style={{ height: '14px' }} />
                                            <span className="placeholder col-10 bg-secondary d-block" style={{ height: '28px' }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="row g-4 mb-4">
                                {[1, 2, 3].map((index) => (
                                    <div key={index} className="col-12 col-md-4">
                                        <div className="card border-0 bg-body-secondary shadow-sm h-100">
                                            <div className="card-body p-4">
                                                <div className="placeholder-glow">
                                                    <span className="placeholder col-7 bg-secondary mb-2 d-block" style={{ height: '16px' }} />
                                                    <span className="placeholder col-5 bg-secondary" style={{ height: '24px' }} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : isLogisticsTx ? (
                        <div className="ltx-kpi-grid">
                            {statItemsLogistics.map((item, index) => (
                                <LogisticsKpiCard key={index} title={item.title} amount={item.value || 0} />
                            ))}
                        </div>
                    ) : (
                        <div className="row g-4 mb-4">
                            {statItemsDefault.map((item, index) => (
                                <div key={index} className="col-12 col-md-4">
                                    <StatsCard title={item.title} amount={item.value || 0} />
                                </div >
                            ))
                            }
                        </div >
                    )
                }
            </div >

            <div
                className={`body table-responsive user-table px-2 ltx-table-scroll ${isLogisticsTx ? 'ltx-table-wrap' : ''}`}
                style={isLogisticsTx ? { overflowX: 'unset' } : { overflowX: 'unset' }}
            >
                <BootstrapTable
                    bootstrap4={true}
                    loading={loading}
                    headerWrapperClasses={isLogisticsTx ? 'thead-light' : 'thead-light'}
                    keyField='id'
                    data={transactions}
                    columns={columns}
                    pagination={paginationFactory({
                        pageListRenderer,
                        hideSizePerPage: true,
                        page: page,
                        sizePerPage: perPage,
                        totalSize: total,
                    })}
                    remote={{
                        pagination: true,
                        filter: !isLogisticsTx,
                        sort: true
                    }}
                    {...(!isLogisticsTx ? { filter: filterFactory(), filterPosition: 'top' } : {})}
                    overlay={overlay}
                    noDataIndication={() => <p className="fw-bold fs-22 mb-0 text-center py-4">No data found</p>}
                    defaultSorted={[{
                        dataField: 'created_at',
                        order: 'desc'
                    }]}
                    onTableChange={handleTableChange}
                />
            </div>
        </>
    );

    if (isLogisticsTx) {
        return (
            <div className="logistics-transaction-page">
                <div className="ltx-card">{inner}</div>
            </div>
        );
    }

    return <div className="">{inner}</div>;
}
