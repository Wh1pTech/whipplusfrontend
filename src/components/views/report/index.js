import { useEffect, useState, useRef } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import overlayFactory from 'react-bootstrap-table2-overlay';
import DateRangePicker from 'rsuite/DateRangePicker';
import { deleteTransactionsAction, exportTransactionsAction, ViewStroesAction, ViewTransactionsAction } from "@/components/actions";
import { confirmAlert } from 'react-confirm-alert';
import Router from 'next/router';
import Select from 'react-select';
import { locationsOption, paymentTypeOptions } from "@/components/constants/AppConstant";
import filterFactory, { textFilter, selectFilter } from 'react-bootstrap-table2-filter';
import StatsCard from "@/components/cards/StatsCard";
import { usePathname } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { json2csv } from 'json-2-csv';
import fileDownload from 'js-file-download';
import { toast } from 'react-toastify';
import CONSTANT from "@/components/api/constants";
import { useExportManager } from '@/components/export/ExportManager';
import {
    setDateRange,
    setTimeRange,
    setPaymentStatus,
    setPaymentMethods,
    setTrackingNumber,
    setCustomerName,
    setOrderNumber,
    setStoreId,
    setSorting,
    setPagination,
    resetFilters
} from '@/redux/report/report.slice';

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',
        borderColor: '#e5e5e5'

    }),
};


function customRound(num) {
    return parseFloat((Math.round(num / 0.05) * 0.05).toFixed(2));
}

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
    const pathName = usePathname();
    const user = useSelector(state => state.data.user);
    const [stores, setStores] = useState([{ label: user?.branch?.business_name, value: user?.branch?.store_id || "" }]);
    const { handleExport, isPolling } = useExportManager(ViewTransactionsAction, exportTransactionsAction);
    
    const dispatch = useDispatch();
    const reportState = useSelector(state => state.report);
    let orderNumberFilter = null;
    let trackingNumberFilter = null;
    let storeIdFilter = null;

    const debounceRef = useRef();

    const loadTransactions = () => {
        const apiParams = {
            page: reportState.pagination.page,
            sizePerPage: reportState.pagination.perPage,
            per_page: reportState.pagination.perPage,
            sortField: reportState.sorting.field || 'created_at',
            sortOrder: reportState.sorting.order || 'desc',
            sort_by: reportState.sorting.field || 'created_at',
            sort_order: reportState.sorting.order || 'desc',
            start_date: reportState.filters.dateRange?.[0] || moment().format('YYYY-MM-DD'),
            end_date: reportState.filters.dateRange?.[1] || moment().format('YYYY-MM-DD'),
            start_time: reportState.filters.timeRange?.[0] || "07:00:00",
            end_time: reportState.filters.timeRange?.[1] || "22:00:00",
            filters: {}
        };

        // Order Number
        if (reportState.filters.orderNumber) {
            apiParams.order_number = reportState.filters.orderNumber;
            apiParams.filters.order_number = {
                filterVal: reportState.filters.orderNumber,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }

        
        // Status
        if (reportState.filters.paymentStatus && reportState.filters.paymentStatus !== "All") {
            apiParams.status = reportState.filters.paymentStatus;
            apiParams.filters.status = {
                filterVal: reportState.filters.paymentStatus,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }
        // Tracking Number
        if (reportState.filters.trackingNumber) {
            apiParams.tracking_number = reportState.filters.trackingNumber;
            apiParams.filters.tracking_number = {
                filterVal: reportState.filters.trackingNumber,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }
        // Customer Name
        if (reportState.filters.customerName) {
            apiParams.customer_name = reportState.filters.customerName;
            apiParams.filters.customer_name = {
                filterVal: reportState.filters.customerName,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }
        // Store Id
        if (reportState.filters.storeId) {
            apiParams.store_id = reportState.filters.storeId;
            apiParams.filters.store_id = {
                filterVal: reportState.filters.storeId,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }
        // Payment Methods
        if (reportState.filters.paymentMethods.length > 0) {
            apiParams.payment_method = reportState.filters.paymentMethods;
            apiParams.filters.payment_method = {
                filterVal: reportState.filters.paymentMethods,
                filterType: 'TEXT',
                comparator: 'LIKE',
                caseSensitive: false
            };
        }

        setLoading(true);
        ViewTransactionsAction(apiParams, (response, error) => {
            if (response) {
                setTransactions(response?.data?.data || []);
                setTotal(response?.data?.total || 0);
                setPage(apiParams.page);
                setPerPage(apiParams.per_page);
                setSalesData(response || {});
                setLoading(false);
                setDisabled(false);
            } else {
                setLoading(false);
                setDisabled(false);
            }
        });
    }
    const handleCancelOrder = (row) => {
        confirmAlert({
            title: 'Order',
            message: 'Are you sure you want to cancel this order?',
            buttons: [
                {
                    label: 'Yes',
                    onClick: () =>
                        deleteTransactionsAction(row.id, (response, err) => {
                            if (response) {
                                loadTransactions();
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
    }
    useEffect(() => {
        if (timeFilter || dateFilter) {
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
            loadTransactions();
            setPage(1);
        }
    }, [timeFilter, dateFilter]);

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

    const columns = [
        {
            dataField: 'id', 
            text: '#', 
            formatter: (cellContent, row, index) => {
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
                className: 'form-control form-control-sm',
                getFilter: (filter) => {
                    orderNumberFilter = filter;
                },
                onFilter: (filterValue) => {
                    console.log('Filter Value Changed:', filterValue);
                    dispatch(setOrderNumber(filterValue));
                    if (!filterValue) {
                        orderNumberFilter('');
                    }
                }
            }),
            filterValue: reportState.filters.orderNumber,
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
                className: 'form-control form-control-sm',
                getFilter: (filter) => {
                    trackingNumberFilter = filter;
                },
                onFilter: (filterValue) => {
                    console.log('Filter Value Changed:', filterValue);
                    dispatch(setTrackingNumber(filterValue));
                    if (!filterValue) {
                        trackingNumberFilter('');
                    }
                }
            }),
            filterValue: reportState.filters.trackingNumber,
            formatter: (cellContent, row) => {
                return (
                    <>
                        {row?.status == 'draft' ? 'Draft' : row?.order?.ninja_order_id}
                    </>
                )
            }
        },
        {
            dataField: 'amount',
            text: 'Amount',
            sort: true,
            sortFunc: (a, b, order) => {
                if (order === 'asc') {
                    return parseFloat(a) - parseFloat(b);
                }
                return parseFloat(b) - parseFloat(a);
            },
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
                return (
                    <div>
                        {row?.status == 'draft' ? 'N/A' : (paymentTypeOptions.find(option => option.value == row?.payment_method)?.label) || 'N/A'}
                    </div>
                );
            },
            width: '100px',
            filterRenderer: (onFilter, column) => filterRenderer(onFilter, column),
            filter: selectFilter({
                options: [{ label: 'Select Payment', value: '' }, ...paymentTypeOptions.filter(item => item.value !== 'cod')].reduce((acc, option) => {
                    acc[option.value] = option.label;
                    return acc;
                }, {}),
                defaultValue: reportState.filters.paymentMethods,
                onFilter: (filterValue) => {
                    console.log('Filter Value Changed:', filterValue);
                    dispatch(setPaymentMethods(filterValue));
                }
            }),
        },
        {
            dataField: 'customer_name',
            text: 'Customer Name',
            filter: textFilter({
                placeholder: 'Search customer...',
                className: 'form-control form-control-sm'
            }),
            filterValue: reportState.filters.customerName || '',
            formatter: (cellContent, row) => {
                return (<>{row?.customeraddressshipping_name || ""}</>);
            }
        },
        {
            dataField: 'payment_method_amount',
            text: 'COD',
            formatter: (cellContent, row) => {
                return (<>{parseFloat(row?.order?.payment_method_amount) > 0 ? "Yes" : "No"}</>);
            }
        },
        {
            dataField: 'store_id', 
            text: 'Store Id',
            formatter: (cellContent, row) => {
                return (<>{row?.branch?.store_id ?? "N/A"}</>)
            },
            filter: selectFilter({
                options: stores,
                placeholder: 'Select Store',
                getFilter: (filter) => {
                    storeIdFilter = filter;
                },
                onFilter: (filterValue) => {
                    console.log('Filter Value Changed:', filterValue);
                    dispatch(setStoreId(filterValue));
                    if (!filterValue) {
                        storeIdFilter('');
                    }
                }
            }),
            filterValue: reportState.filters.storeId
        },
        {
            dataField: 'updated_at',
            dataField: 'updated_at',
            text: 'Date',
            sort: true,
            formatter: (cell, row) => {
                return moment(row?.updated_at).format('DD/MM/YYYY')
            },
            sortFunc: (a, b, order) => {
                const dateA = moment(a).valueOf();
                const dateB = moment(b).valueOf();
                if (order === 'asc') {
                    return dateA - dateB;
                }
                return dateB - dateA;
            },
            formatter: (cell, row) => {
                return moment(row?.updated_at).format('DD/MM/YYYY HH:mm:ss')
            }
        },
        {
            text: 'Action',
            dataField: null,
            formatter: (cellContent, row) => {
                return (
                    <div className=' '>
                        <button
                            className="btn btn-primary"
                            disabled={disabled}
                            onClick={() => redirectUrl(row.id)}
                        >
                            View
                        </button>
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
                {console.log(reportState.filters, "reportState.filters")}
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
        console.log('Table Change:', type, newState);
        
        if (Number(newState.page) === 0) {
            newState.page = Number(newState.page) + 1;
        }

        // Update Redux state based on table changes
        if (type === 'filter') {
            console.log('Filter State:', newState.filters);
            if (newState.filters?.tracking_number?.filterVal) {
                dispatch(setTrackingNumber(newState.filters.tracking_number.filterVal));
            }
            if (newState.filters?.customer_name?.filterVal) {
                dispatch(setCustomerName(newState.filters.customer_name.filterVal));
            }
            if (newState.filters?.order_number?.filterVal) {
                console.log('Setting Order Number:', newState.filters.order_number.filterVal);
                dispatch(setOrderNumber(newState.filters.order_number.filterVal));
            }
            if (newState.filters?.store_id?.filterVal) {
                dispatch(setStoreId(newState.filters.store_id.filterVal));
            }
        }

        if (type === 'sort') {
            const sortField = newState.sortField || 'created_at';
            const sortOrder = newState.sortOrder || 'desc';
            
            dispatch(setSorting({
                field: sortField,
                order: sortOrder
            }));
        }

        dispatch(setPagination({
            page: newState.page,
            perPage: newState.sizePerPage
        }));

        await loadTransactions();
    }

    const handleCheckboxChange = (event) => {
        const { value, checked } = event.target;

        setSelectedOptions((prevSelected) =>
            checked
                ? [...prevSelected, value] // Add value if checked
                : prevSelected.filter((item) => item !== value) // Remove value if unchecked
        );
    };

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            loadTransactions();
        }, 300); // 300ms debounce
        return () => clearTimeout(debounceRef.current);
    }, [reportState.filters, reportState.sorting, reportState.pagination]);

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

    useEffect(() => {
        if (!reportState.filters.dateRange) {
            const today = new Date();
            dispatch(setDateRange([
                moment(today).format('YYYY-MM-DD'),
                moment(today).format('YYYY-MM-DD')
            ]));
        }
    }, []);

    useEffect(() => {
        if (orderNumberFilter && reportState.filters.orderNumber) {
            orderNumberFilter(reportState.filters.orderNumber);
        }
        if (trackingNumberFilter && reportState.filters.trackingNumber) {
            trackingNumberFilter(reportState.filters.trackingNumber);
        }
        if (storeIdFilter && reportState.filters.storeId) {
            storeIdFilter(reportState.filters.storeId);
        }
    }, [reportState.filters]);

    const downloadTransactions = async (params) => {
        setDisabled(true);
        try {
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

            if (params.sortField === 'created_at') {
                apiParams.sort_by = 'created_at';
                apiParams.sort_order = params.sortOrder;
            } else if (params.sortField === 'amount') {
                apiParams.sort_by = 'amount';
                apiParams.sort_order = params.sortOrder;
            }

            
            if (selectedOptions.length > 0) {
                apiParams.payment_method = selectedOptions
            }

            apiParams.start_time = params.start_time || "07:00:00";
            apiParams.end_time = params.end_time || "22:00:00";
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

    // Add debug logs
    useEffect(() => {
        console.log('Report State:', reportState);
        console.log('Order Number Filter:', reportState.filters.orderNumber);
    }, [reportState]);

    return (
        <div className="mx-4">
            <div>
                <div className="d-flex flex-row flex-wrap my-3 gap-3 justify-content-between align-items-center">
                    <div className="d-flex flex-row flex-wrap gap-3">
                        <p className="fs-22 fw-bold mb-0">Report</p>
                        <p className="fs-16 fw-bold align-self-center mb-0">Sales:Summary</p>
                    </div>
                    <div className=" d-flex gap-3 align-items-center">
                        <div className="d-flex gap-2 justify-content-center align-items-center align-self-center">
                            <span>Time:</span>
                            <DateRangePicker
                                ranges={["Today"]}
                                id="time-filter"
                                format="HH:mm:ss"
                                showMeridian
                                defaultValue={[
                                    new Date(new Date().setHours(7, 0, 0, 0)),
                                    new Date(new Date().setHours(22, 0, 0, 0))
                                ]}
                                onChange={(e) => {
                                    if (e === null) {
                                        dispatch(setTimeRange(null));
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
                                    dispatch(setTimeRange([start, end]));
                                }}
                            />
                        </div>
                        <div className="d-flex gap-2 justify-content-center align-items-center">
                            <span>Date:</span>
                            <DateRangePicker
                                placement="autoVerticalEnd"
                                value={
                                    reportState.filters.dateRange && reportState.filters.dateRange[0] && reportState.filters.dateRange[1]
                                        ? [
                                            new Date(reportState.filters.dateRange[0]),
                                            new Date(reportState.filters.dateRange[1])
                                        ]
                                        : [
                                            new Date(),
                                            new Date()
                                        ]
                                }
                                onChange={(e) => {
                                    if (e === null) {
                                        dispatch(setDateRange(null));
                                        return;
                                    }
                                    const startDate = moment(e[0]).format('YYYY-MM-DD');
                                    const endDate = moment(e[1]).format('YYYY-MM-DD');
                                    dispatch(setDateRange([startDate, endDate]));
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="d-flex flex-row flex-wrap mb-4 gap-3 justify-content-between align-items-center">
                    <div className="d-flex flex-row flex-wrap  gap-3">
                        <div className={`filter-pill ${(paymentStatus === 'All') ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('All');
                        }}>All</div>
                        <button className={`filter-pill ${activeFilter === 'paid' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('paid');
                        }}>Succeeded</button>
                        <button className={`filter-pill ${activeFilter === 'unpaid' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('unpaid');
                        }} >Unpaid</button>
                        <button className={`filter-pill ${activeFilter === 'cancelled' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('cancelled');
                        }}>Cancelled</button>
                        <button className={`filter-pill ${activeFilter === 'draft' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('draft');
                        }}>Draft</button>
                    </div>
                    <div className="d-flex flex-row flex-wrap  gap-3">
                        {paymentTypeOptions.filter(item => item.value !== 'cod').map((option) => (
                            <div key={option.value} className="d-flex flex-row flex-wrap gap-1 align-items-center">
                                <label htmlFor={option.value} className="form-check-label">
                                    {option.label}
                                </label>
                                <input
                                    id={option.value}
                                    type="checkbox"
                                    className="form-check-input"
                                    value={option.value}
                                    checked={selectedOptions.includes(option.value)}
                                    onChange={handleCheckboxChange}
                                />
                            </div>
                        ))}
                        <div key={'cashondelivery'} className="d-flex flex-row flex-wrap gap-1 align-items-center">
                            <label htmlFor={'cashondelivery'} className="form-check-label">
                                CASH ON DELIVERY
                            </label>
                            <input
                                id={'cod'}
                                type="checkbox"
                                className="form-check-input"
                                value={'cashondelivery'}
                                checked={selectedOptions.includes('cashondelivery')}
                                onChange={handleCheckboxChange}
                            />
                        </div>
                    </div>
                </div>
                <div className="d-flex flex-row flex-wrap mb-4 gap-5  ">
                    <div className="flex-fill ">
                        <StatsCard title="Today Transaction" amount={salesData?.todays_sale || 0} />
                    </div>
                    <div className="flex-fill">
                        <StatsCard title="This Week" amount={salesData?.weekly_sale || 0} />
                    </div>
                    <div className="flex-fill">
                        <StatsCard title="This Month" amount={salesData?.monthly_sale || 0} />
                    </div>

                </div>
            </div>
            <div>
                <div className="text-end">
                    {transactions && (transactions.length > 0) && <button
                        onClick={() => handleDownloadCSV()}
                        className="btn btn-primary mb-2"
                    >
                        Download CSV
                    </button>}
                </div>
                <div className="body table-responsive- user-table px-2" style={{ overflowX: 'unset' }}>
                    <BootstrapTable
                        bootstrap4={true}
                        loading={loading}
                        headerWrapperClasses="thead-light"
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
                            filter: true,
                            sort: true
                        }}
                        filter={filterFactory()}
                        filterPosition="top"
                        overlay={overlay}
                        noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
                        defaultSorted={[{
                            dataField: 'created_at',
                            order: 'desc'
                        }]}
                        onTableChange={onTableChange}
                    />
                </div>
            </div>
        </div >
    )


}
export default Report;  