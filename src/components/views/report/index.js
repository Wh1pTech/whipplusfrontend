import { useEffect, useMemo, useRef, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import overlayFactory from 'react-bootstrap-table2-overlay';
import { exportTransactionsAction, ViewStroesAction, ViewTransactionsAction } from "@/components/actions";
import Router, { useRouter } from 'next/router';
import Select from 'react-select';
import { paymentTypeOptions, partnerTypeOptions } from "@/components/constants/AppConstant";
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import StatsCard from "@/components/cards/StatsCard";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { useExportManager } from '@/components/export/ExportManager';
// Reusable components
import PaymentFilters from "@/components/common/PaymentFilters";
import PaymentMethodSelector from "@/components/common/PaymentMethodSelector";
import SalesReportHeader from "@/components/common/SalesReportHeader";
import LogisticsReportToolbar from "@/components/views/report/LogisticsReportToolbar";
import LogisticsKpiCard from "@/components/views/transactions/LogisticsKpiCard";
import can from "@/components/store/can";
import { CustomPagination } from "@/components/common";

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};


const Report = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [disabled, setDisabled] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(20);
    const [tableState, setTableState] = useState({});
    const [activeFilter, setActiveFilter] = useState('All');
    const [salesData, setSalesData] = useState({});
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [timeFilter, setTimeFilter] = useState(null);
    const [dateFilter, setDateFilter] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState("All");
    const user = useSelector(state => state.data.user);
    const [selectedPartnerType, setSelectedPartnerType] = useState(user?.parent_branch_id ? partnerTypeOptions.filter(item => item.value === user?.branch?.partner_type)[0]?.value : partnerTypeOptions[0]?.value);
    const pathName = usePathname();
    const router = useRouter();
    const isLogisticsReport =
        pathName === '/logistics/report' || pathName?.startsWith('/logistics/report');

    const [searchQuery, setSearchQuery] = useState('');
    const [searchDebounced, setSearchDebounced] = useState('');
    const [searchFieldType, setSearchFieldType] = useState('order');
    const [toolbarPaymentMethod, setToolbarPaymentMethod] = useState('');
    const [deliveryType, setDeliveryType] = useState('');

    const [stores, setStores] = useState([{ label: user?.branch?.business_name, value: user?.branch?.store_id || "" }]);
    const { handleExport } = useExportManager(ViewTransactionsAction, exportTransactionsAction);
    const tableStateRef = useRef(tableState);
    const logisticsSearchDepsSkipRef = useRef(true);
    useEffect(() => {
        tableStateRef.current = tableState;
    }, [tableState]);

    useEffect(() => {
        if (isLogisticsReport) {
            logisticsSearchDepsSkipRef.current = true;
        }
    }, [isLogisticsReport]);

    const loadTransactions = async (params) => {
        setActiveFilter(paymentStatus);
        setDisabled(true);
        const apiParams = { ...params };

        if (paymentStatus === "All") {
            apiParams.status = "";
        } else {
            apiParams.status = paymentStatus;
        }

        if (isLogisticsReport) {
            const q = searchDebounced?.trim();
            delete apiParams.order_number;
            delete apiParams.tracking_number;
            delete apiParams.customer_name;
            if (q) {
                if (searchFieldType === 'order') apiParams.order_number = q;
                else if (searchFieldType === 'tracking') apiParams.tracking_number = q;
                else if (searchFieldType === 'customer') apiParams.customer_name = q;
            }
            const filters = { ...(apiParams.filters || {}) };
            if (toolbarPaymentMethod) {
                filters.payment_method = { filterVal: toolbarPaymentMethod };
            } else {
                delete filters.payment_method;
            }
            apiParams.filters = filters;
            apiParams.per_page = apiParams.per_page ?? perPage;
        } else {
            if (selectedOptions.length > 0) {
                apiParams.payment_method = selectedOptions;
            }
            if (params.filters?.tracking_number?.filterVal) {
                apiParams.tracking_number = params.filters.tracking_number.filterVal;
            }
            if (params.filters?.customer_name?.filterVal) {
                apiParams.customer_name = params.filters.customer_name.filterVal;
            }
            if (params.filters?.order_number?.filterVal) {
                apiParams.order_number = params.filters?.order_number?.filterVal;
            }
        }

        if (selectedPartnerType) {
            apiParams.partner_type = selectedPartnerType;
        }

        if (isLogisticsReport && deliveryType) {
            apiParams.shipping_type = deliveryType;
        }

        if (params.sortField === 'created_at') {
            apiParams.sort_by = 'created_at';
            apiParams.sort_order = params.sortOrder;
        } else if (params.sortField === 'amount') {
            apiParams.sort_by = 'amount';
            apiParams.sort_order = params.sortOrder;
        }
        apiParams.start_time = params.start_time || "07:00:00";
        apiParams.end_time = params.end_time || "22:00:00";
        apiParams.start_date = params.start_date || moment().startOf('day').format('YYYY-MM-DD');
        apiParams.end_date = params.end_date || moment().endOf('day').format('YYYY-MM-DD');

        setLoading(true);
        ViewTransactionsAction(apiParams, (response, error) => {
            if (response) {
                setTransactions(response?.data?.data || []);
                setTotal(response?.data?.total || 1);
                setPage(params?.page);
                setDisabled(false);
                setSalesData(response || {});
                setLoading(false);
            } else {
                setLoading(false);
                setDisabled(false);
            }
        });
    };

    useEffect(() => {
        const t = setTimeout(() => setSearchDebounced(searchQuery), 400);
        return () => clearTimeout(t);
    }, [searchQuery]);

    useEffect(() => {
        if (router.isReady && isLogisticsReport) {
            setPerPage(10);
        }
    }, [router.isReady, isLogisticsReport]);

    useEffect(() => {
        if (isLogisticsReport && router.isReady && dateFilter === null) {
            setDateFilter([
                moment().subtract(7, 'days').startOf('day').toDate(),
                moment().endOf('day').toDate(),
            ]);
        }
    }, [isLogisticsReport, router.isReady, dateFilter]);

    useEffect(() => {
        if (timeFilter || dateFilter) {
            const newState = { ...tableState };

            if (timeFilter) {
                newState.start_time = timeFilter[0];
                newState.end_time = timeFilter[1];
            }

            if (dateFilter) {
                newState.start_date = moment(dateFilter[0]).format('YYYY-MM-DD');
                newState.end_date = moment(dateFilter[1]).format('YYYY-MM-DD');
            }

            newState.page = 1;

            setTableState(newState);
            loadTransactions(newState);
            setPage(1);
        }
    }, [timeFilter, dateFilter, selectedPartnerType]);

    useEffect(() => {
        if (!isLogisticsReport) return;
        if (!dateFilter?.length) return;
        if (logisticsSearchDepsSkipRef.current) {
            logisticsSearchDepsSkipRef.current = false;
            return;
        }
        const newState = { ...tableStateRef.current, page: 1 };
        setTableState(newState);
        setPage(1);
        loadTransactions({
            ...newState,
            per_page: perPage,
            sortField: newState.sortField || 'created_at',
            sortOrder: newState.sortOrder || 'desc',
        });
    }, [
        isLogisticsReport,
        searchDebounced,
        searchFieldType,
        toolbarPaymentMethod,
        perPage,
        paymentStatus,
        deliveryType,
    ]);

    const handlePartnerTypeChange = (selectedOption) => {
        setSelectedPartnerType(selectedOption?.value);
    };

    const handleLogisticsReset = () => {
        setPaymentStatus('All');
        setTimeFilter(null);
        setDateFilter([
            moment().subtract(7, 'days').startOf('day').toDate(),
            moment().endOf('day').toDate(),
        ]);
        setSelectedPartnerType(
            user?.parent_branch_id
                ? partnerTypeOptions.find((item) => item.value === user?.branch?.partner_type)?.value
                : partnerTypeOptions[0]?.value
        );
        setSearchQuery('');
        setSearchDebounced('');
        setSearchFieldType('order');
        setToolbarPaymentMethod('');
        setDeliveryType('');
        setPerPage(10);
    };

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
            Router.push(`/logistics/report/${id}`)
        } else {
            Router.push(`/report/${id}`)
        }
    };


    const formatOrderType = (str) => {
        if (!str) return '';
        return str
            .split('_')
            .map(word =>
                // Check if the word is 'rts' (case-insensitive check is safer)
                word.toLowerCase() == 'rts'
                    ? 'RTS'
                    : word.charAt(0).toUpperCase() + word.slice(1)
            )
            .join(' ');                      // Join with space: "New Order"
    };

    const sortIconClass = isLogisticsReport ? 'ltx-sort-icon' : '';

    const columns = useMemo(
        () => [
            {
                dataField: 'id',
                text: '#',
                formatter: (_, __, index) =>
                    isLogisticsReport ? (page - 1) * perPage + index + 1 : index + 1,
            },
            {
                dataField: 'order_type',
                text: 'Order Type',
                formatter: (_, row) => formatOrderType(row?.order?.order_type),
            },
            {
                dataField: 'order_number',
                text: 'Order Number',
                ...(isLogisticsReport
                    ? {}
                    : {
                        filter: textFilter({
                            placeholder: 'Search order...',
                            className: 'form-control form-control-sm',
                        }),
                    }),
                formatter: (_, row) => row?.order?.order_number,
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
                dataField: 'tracking_number',
                text: 'Tracking Number',
                ...(isLogisticsReport
                    ? {}
                    : {
                        filter: textFilter({
                            placeholder: 'Search tracking...',
                            className: 'form-control form-control-sm',
                        }),
                    }),
                formatter: (_, row) =>
                    row?.status == 'draft' ? 'Draft' : row?.order?.ninja_order_id,
            },
            {
                dataField: 'amount',
                text: 'Amount',
                sort: true,
                ...(isLogisticsReport
                    ? {
                        headerFormatter: (col) => (
                            <span>
                                {col.text}{' '}
                                <i
                                    className={`bi bi-arrow-down-up ${sortIconClass}`}
                                    aria-hidden="true"
                                />
                            </span>
                        ),
                    }
                    : {}),
                formatter: (_, row) => `RM ${row?.amount}`,
            },
            {
                dataField: 'payment_method',
                text: 'Payment Method',
                width: '100px',
                formatter: (_, row) =>
                    row?.status == 'draft'
                        ? 'N/A'
                        : paymentTypeOptions.find((option) => option.value == row?.payment_method)?.label ||
                        'N/A',
                ...(isLogisticsReport
                    ? {}
                    : {
                        filterRenderer: (onFilter, column) => filterRenderer(onFilter, column),
                        filter: selectFilter({
                            options: [
                                { label: 'Select Payment', value: '' },
                                ...paymentTypeOptions.filter((item) => item.value !== 'cod'),
                            ].reduce((acc, option) => {
                                acc[option.value] = option.label;
                                return acc;
                            }, {}),
                        }),
                    }),
            },
            {
                dataField: 'customer_name',
                text: 'Customer Name',
                ...(isLogisticsReport
                    ? {}
                    : {
                        filter: textFilter({
                            placeholder: 'Search customer...',
                            className: 'form-control form-control-sm',
                        }),
                    }),
                formatter: (_, row) => row?.customeraddressshipping_name || '',
            },
            {
                dataField: 'payment_method_amount',
                text: 'COD',
                formatter: (_, row) =>
                    parseFloat(row?.order?.payment_method_amount) > 0 ? 'Yes' : 'No',
            },
            {
                dataField: 'store_id',
                text: 'Store ID',
                formatter: (_, row) => row?.branch?.store_id ?? 'N/A',
                ...(isLogisticsReport
                    ? {}
                    : {
                        filter: selectFilter({
                            options: stores,
                            placeholder: 'Select Store',
                        }),
                    }),
            },
            {
                dataField: 'ninja_van_status',
                text: 'Ninja Van Status',
                formatter: (_, row) => row?.order?.ninja_van_status || 'N/A',
            },
            // {
            //     dataField: 'service_type',
            //     text: 'Service Type',
            //     formatter: (_, row) => {
            //         const type = row?.order?.receiving_address?.service_provider;
            //         return type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Ninjavan';
            //     },
            // },
            {
                dataField: 'created_at',
                text: 'Date',
                sort: true,
                ...(isLogisticsReport
                    ? {
                        headerFormatter: (col) => (
                            <span>
                                {col.text}{' '}
                                <i
                                    className={`bi bi-arrow-down-up ${sortIconClass}`}
                                    aria-hidden="true"
                                />
                            </span>
                        ),
                    }
                    : {}),
                formatter: (_, row) => moment(row?.created_at).format('DD/MM/YYYY'),
                sortFunc: (a, b, order) => {
                    if (order === 'asc') {
                        return new Date(a) - new Date(b);
                    }
                    return new Date(b) - new Date(a);
                },
            },
            {
                isDummyField: true,
                text: 'Action',
                dataField: 'action',
                formatter: (_, row) =>
                    isLogisticsReport ? (
                        <div className="lrx-action-group">
                            <button
                                type="button"
                                className="lrx-action-btn"
                                disabled={disabled}
                                title="View"
                                onClick={() => redirectUrl(row.id)}
                            >
                                <i className="bi bi-eye" aria-hidden="true" />
                            </button>
                            <button type="button" className="lrx-action-btn" disabled title="Sync" aria-label="Sync">
                                <i className="bi bi-arrow-repeat" aria-hidden="true" />
                            </button>
                            <button type="button" className="lrx-action-btn" disabled title="Delete" aria-label="Delete">
                                <i className="bi bi-trash" aria-hidden="true" />
                            </button>
                            <button type="button" className="lrx-action-btn" disabled title="Print" aria-label="Print">
                                <i className="bi bi-printer" aria-hidden="true" />
                            </button>
                        </div>
                    ) : (
                        <div>
                            <button
                                type="button"
                                className="btn btn-primary"
                                disabled={disabled}
                                onClick={() => redirectUrl(row.id)}
                            >
                                View
                            </button>
                        </div>
                    ),
            },
        ],
        [
            isLogisticsReport,
            page,
            perPage,
            stores,
            disabled,
            sortIconClass,
            paymentTypeOptions,
        ]
    );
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
    // useEffect(() => {
    //     loadTransactions(tableState);
    // }, []);

    const handleCheckboxChange = (event) => {
        const { value, checked } = event.target;

        setSelectedOptions((prevSelected) =>
            checked
                ? [...prevSelected, value] // Add value if checked
                : prevSelected.filter((item) => item !== value) // Remove value if unchecked
        );
    };

    useEffect(() => {
        if (isLogisticsReport) return;
        if ((selectedOptions.length > 0) || paymentStatus || selectedPartnerType) {
            loadTransactions({
                ...tableState,
                status: paymentStatus,
                page: 1,
                sortOrder: 'desc',
                sortField: 'created_at',
                sizePerPage: perPage,
                per_page: perPage,
                sort_by: 'created_at',
                sort_order: 'desc'
            })
        }
    }, [selectedOptions, paymentStatus, selectedPartnerType, isLogisticsReport]);

    useEffect(() => {
        if (user?.branch_id) {
            let payload = {
                parentId: user?.branch_id
            }
            ViewStroesAction(payload, (response, err) => {
                if (response) {
                    console.log(response);
                    let stores = response?.data?.map(item => ({ label: item?.business_name, value: item?.store_id }));
                    setStores([{ label: user?.branch?.business_name, value: user?.branch?.store_id || "" }, ...stores]);
                }
            })
        }
    }, [user]);

    const downloadTransactions = async (params) => {
        setDisabled(true);
        try {
            const apiParams = { ...params };

            if (paymentStatus === 'All') {
                apiParams.status = '';
            } else {
                apiParams.status = paymentStatus;
            }

            if (isLogisticsReport) {
                const q = searchDebounced?.trim();
                delete apiParams.order_number;
                delete apiParams.tracking_number;
                delete apiParams.customer_name;
                if (q) {
                    if (searchFieldType === 'order') apiParams.order_number = q;
                    else if (searchFieldType === 'tracking') apiParams.tracking_number = q;
                    else if (searchFieldType === 'customer') apiParams.customer_name = q;
                }
                const filters = { ...(apiParams.filters || {}) };
                if (toolbarPaymentMethod) {
                    filters.payment_method = { filterVal: toolbarPaymentMethod };
                } else {
                    delete filters.payment_method;
                }
                apiParams.filters = filters;
                apiParams.per_page = apiParams.per_page ?? perPage;
                if (deliveryType) {
                    apiParams.shipping_type = deliveryType;
                }
            } else {
                if (params.filters?.tracking_number?.filterVal) {
                    apiParams.tracking_number = params.filters.tracking_number.filterVal;
                }
                if (params.filters?.customer_name?.filterVal) {
                    apiParams.customer_name = params.filters.customer_name.filterVal;
                }
                if (params.filters?.order_number?.filterVal) {
                    apiParams.order_number = params.filters?.order_number?.filterVal;
                }
                if (selectedOptions.length > 0) {
                    apiParams.payment_method = selectedOptions;
                }
            }

            if (params.sortField === 'created_at') {
                apiParams.sort_by = 'created_at';
                apiParams.sort_order = params.sortOrder;
            } else if (params.sortField === 'amount') {
                apiParams.sort_by = 'amount';
                apiParams.sort_order = params.sortOrder;
            }
            if (!isLogisticsReport && selectedOptions.length > 0) {
                apiParams.payment_method = selectedOptions;
            }
            apiParams.partner_type = selectedPartnerType;

            apiParams.start_time = params.start_time || '07:00:00';
            apiParams.end_time = params.end_time || '22:00:00';
            apiParams.start_date = params.start_date || moment().startOf('day').format('YYYY-MM-DD');
            apiParams.end_date = params.end_date || moment().endOf('day').format('YYYY-MM-DD');
            setDisabled(false);
            await handleExport(apiParams);
        } catch (error) {
            console.error('Export failed:', error);
            setDisabled(false);
        }
    }

    function wrapText(text, maxLength = 80) {
        if (typeof text !== 'string') return text;
        return text.replace(new RegExp(`(.{1,${maxLength}})(\\s+|$)`, 'g'), '$1\n').trim();
    }

    const handleDownloadCSV = async () => {
        setDisabled(true);
        await downloadTransactions({
            ...tableState,
            withoutPagination: true,
        });
        setDisabled(false);
    }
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

    // --- Stats Cards Configuration ---
    const statsConfig = [
        { title: 'Today Transaction', value: salesData?.todays_sale },
        { title: 'This Week', value: salesData?.weekly_sale },
        { title: 'This Month', value: salesData?.monthly_sale },
    ];

    const logisticsStatsConfig = useMemo(
        () => [
            { title: 'Total Transaction', value: salesData?.total_sale },
            { title: 'This Week', value: salesData?.weekly_sale },
            { title: 'This Month', value: salesData?.monthly_sale },
        ],
        [salesData?.total_sale, salesData?.weekly_sale, salesData?.monthly_sale]
    );

    const pageListRenderer = (props) => (
        <CustomPagination
            {...props}
            compact={isLogisticsReport}
            variant={isLogisticsReport ? 'logistics' : 'default'}
        />
    );

    if (isLogisticsReport) {
        return (
            <div className="logistics-transaction-page logistics-report-page">
                <div className="lrx-shell">
                    <div className="lrx-card">
                        <div className="lrx-title-row">
                            <h1>Report</h1>
                            <span className="lrx-title-sep" aria-hidden="true" />
                            <span className="lrx-title-sub">Sales: Summary</span>
                        </div>
                        <hr className="lrx-divider" />
                        <div className="lrx-status-download-row">
                            <PaymentFilters
                                activeFilter={paymentStatus}
                                setPaymentStatus={setPaymentStatus}
                                variant="underline"
                            />
                            {can('access', 'export reports') && (
                                <button
                                    type="button"
                                    className="lrx-btn-download"
                                    onClick={() => handleDownloadCSV()}
                                    disabled={disabled || loading || !transactions?.length}
                                >
                                    Download CSV
                                </button>
                            )}
                        </div>
                        <hr className="lrx-divider" />
                        <div className="lrx-toolbar-block">
                            <LogisticsReportToolbar
                                user={user}
                                dateFilter={dateFilter}
                                setDateFilter={setDateFilter}
                                setTimeFilter={setTimeFilter}
                                partnerTypeOptions={partnerTypeOptions}
                                selectedPartnerType={selectedPartnerType}
                                handlePartnerTypeChange={handlePartnerTypeChange}
                                customStyles={customStyles}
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
                        </div>
                        <hr className="lrx-divider" />
                        {loading ? (
                            <div className="lrx-kpi-grid">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="ltx-kpi-card ltx-kpi-card--inline">
                                        <div className="ltx-kpi-main w-100">
                                            <div className="placeholder-glow">
                                                <span
                                                    className="placeholder col-8 bg-secondary mb-3 d-block"
                                                    style={{ height: '14px' }}
                                                />
                                                <span
                                                    className="placeholder col-10 bg-secondary d-block"
                                                    style={{ height: '28px' }}
                                                />
                                            </div>
                                        </div>
                                        <div
                                            className="placeholder-glow flex-shrink-0 rounded"
                                            style={{ width: 72, height: 48 }}
                                            aria-hidden="true"
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="lrx-kpi-grid">
                                {logisticsStatsConfig.map((stat, index) => (
                                    <LogisticsKpiCard
                                        key={index}
                                        variant="inline"
                                        title={stat.title}
                                        amount={stat.value || 0}
                                    />
                                ))}
                            </div>
                        )}
                        <hr className="lrx-divider" />
                        <div
                            className="body table-responsive user-table px-2 lrx-table-wrap"
                            style={{ overflowX: 'unset' }}
                        >
                            <BootstrapTable
                                bootstrap4={true}
                                loading={loading}
                                headerWrapperClasses="thead-light"
                                keyField="id"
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
                                    filter: false,
                                    sort: true,
                                }}
                                overlay={overlay}
                                noDataIndication={() => (
                                    <p className="fw-bold fs-22 mb-0 text-center py-4">No data found</p>
                                )}
                                defaultSorted={[
                                    {
                                        dataField: 'created_at',
                                        order: 'desc',
                                    },
                                ]}
                                onTableChange={onTableChange}
                            />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-4">
            <div>
                {/* 1. Header Section */}
                <SalesReportHeader
                    user={user}
                    tableState={tableState}
                    setTableState={setTableState}
                    loadTransactions={loadTransactions}
                    setTimeFilter={setTimeFilter}
                    setDateFilter={setDateFilter}
                    partnerTypeOptions={partnerTypeOptions}
                    selectedPartnerType={selectedPartnerType}
                    handlePartnerTypeChange={handlePartnerTypeChange}
                />

                {/* 2. Controls Toolbar (Optimized Layout) */}
                <div className="d-flex flex-column flex-xl-row justify-content-between align-items-start align-items-xl-center gap-3 mb-4">
                    {/* Left: Status Tabs */}
                    <div className="flex-grow-0">
                        <PaymentFilters
                            activeFilter={activeFilter}
                            setPaymentStatus={setPaymentStatus}
                        />
                    </div>

                    <div className="flex-grow-0">
                        <PaymentMethodSelector
                            paymentTypeOptions={paymentTypeOptions}
                            selectedOptions={selectedOptions}
                            handleCheckboxChange={handleCheckboxChange}
                        />
                    </div>
                </div >

                {/* 3. Stats Grid */}
                <div className="row g-4 mb-4">
                    {statsConfig.map((stat, index) => (
                        <div key={index} className="col-12 col-md-4">
                            <StatsCard title={stat.title} amount={stat.value || 0} />
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <div className="text-end">
                    {transactions && transactions.length > 0 && (
                        <button
                            onClick={() => handleDownloadCSV()}
                            className="btn btn-primary mb-2"
                        >
                            Download CSV
                        </button>
                    )}
                </div>
                <div className="body table-responsive- user-table px-2" style={{ overflowX: 'unset' }}>
                    <BootstrapTable
                        bootstrap4={true}
                        loading={loading}
                        headerWrapperClasses="thead-light"
                        keyField="id"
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
                            filter: true,
                            sort: true,
                        }}
                        filter={filterFactory()}
                        filterPosition="top"
                        overlay={overlay}
                        noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                        defaultSorted={[
                            {
                                dataField: 'created_at',
                                order: 'desc',
                            },
                        ]}
                        onTableChange={onTableChange}
                    />
                </div>
            </div>
        </div >
    );
}
export default Report;  