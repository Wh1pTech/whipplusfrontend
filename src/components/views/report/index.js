import { useEffect, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import overlayFactory from 'react-bootstrap-table2-overlay';
import { exportTransactionsAction, ViewStroesAction, ViewTransactionsAction } from "@/components/actions";
import Router from 'next/router';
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
    const [stores, setStores] = useState([{ label: user?.branch?.business_name, value: user?.branch?.store_id || "" }]);
    const { handleExport } = useExportManager(ViewTransactionsAction, exportTransactionsAction);

    const loadTransactions = async (params) => {
        setActiveFilter(paymentStatus);
        setDisabled(true);
        if (paymentStatus === "All") {
            params.status = "";
        } else {
            params.status = paymentStatus;
        }
        if (selectedOptions.length > 0) {
            params.payment_method = selectedOptions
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
            loadTransactions(newState);
            setPage(1);
        }
    }, [timeFilter, dateFilter, selectedPartnerType]);

    const handlePartnerTypeChange = (selectedOption) => {
        setSelectedPartnerType(selectedOption.value);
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
            dataField: 'order_type',
            text: 'Order Type',
            formatter: (_, row) => formatOrderType(row?.order?.order_type)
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
            dataField: 'store_id', text: 'Store Id',
            formatter: (cellContent, row) => {
                return (<>{row?.branch?.store_id ?? "N/A"}</>)
            },
            filter: selectFilter({
                options: stores,
                placeholder: 'Select Store'
            })
        },
        {
            dataField: 'created_at',
            text: 'Date',
            sort: true,
            formatter: (cell, row) => {
                return moment(row?.created_at).format('DD/MM/YYYY')
            },
            sortFunc: (a, b, order) => {
                if (order === 'asc') {
                    return new Date(a) - new Date(b);
                }
                return new Date(b) - new Date(a);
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
            dataField: 'service_type',
            text: 'Service Type',
            formatter: (_, row) => {
                const type = row?.order?.receiving_address?.service_provider;
                return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Ninjavan";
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
                        {/* {(row?.status !== 'cancelled') && (
                            <button className="btn btn-danger m-3" onClick={() => {
                                handleCancelOrder(row);
                            }}>Return</button>
                        )} */}
                    </div>
                );
            }
        }

    ];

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
    }, [selectedOptions, paymentStatus, selectedPartnerType]);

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
            apiParams.partner_type = selectedPartnerType;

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

    // --- Stats Cards Configuration ---
    // 1. Define your data config (Easy to read & maintain)
    const statsConfig = [
        { title: "Today Transaction", value: salesData?.todays_sale },
        { title: "This Week", value: salesData?.weekly_sale },
        { title: "This Month", value: salesData?.monthly_sale },
    ];

    return (
        <div className="mx-4">
            <div>
                {/* 1. Header Section */}
                <SalesReportHeader
                    user={user}
                    // Grouping state props helps readability
                    tableState={tableState}
                    setTableState={setTableState}
                    loadTransactions={loadTransactions}
                    // Filter props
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

                    {/* Right: Method Checkboxes */}
                    <div className="flex-grow-0">
                        <PaymentMethodSelector
                            paymentTypeOptions={paymentTypeOptions}
                            selectedOptions={selectedOptions}
                            handleCheckboxChange={handleCheckboxChange}
                        />
                    </div>
                </div>

                {/* 3. Stats Grid */}
                <div className="row g-4 mb-4">
                    {statsConfig.map((stat, index) => (
                        <div key={index} className="col-12 col-md-4">
                            <StatsCard
                                title={stat.title}
                                amount={stat.value || 0}
                            />
                        </div>
                    ))}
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
                            pageListRenderer: CustomPagination,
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