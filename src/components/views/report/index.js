import { useEffect, useState } from "react";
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
import { useSelector } from "react-redux";
import { json2csv } from 'json-2-csv';
import fileDownload from 'js-file-download';
import { toast } from 'react-toastify';
import CONSTANT from "@/components/api/constants";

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

    const loadTransactions = async (params) => {
        setActiveFilter(paymentStatus);
        if (paymentStatus === "All") {
            params.status = "";
        } else {
            params.status = paymentStatus;
        }
        if (selectedOptions.length > 0) {
            params.payment_method = selectedOptions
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

                setSalesData(response || {});
                setLoading(false);

            } else {
                setLoading(false);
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
                                loadTransactions(tableState);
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
            loadTransactions(newState);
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
            text: 'Action',
            dataField: null,
            formatter: (cellContent, row) => {
                return (

                    <div className=' '>
                        <button
                            className="btn btn-primary"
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
        if ((selectedOptions.length > 0) || paymentStatus) {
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
    }, [selectedOptions, paymentStatus]);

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
        if (selectedOptions.length > 0) {
            params.payment_method = selectedOptions;
        }
        if (paymentStatus === "All") {
            params.status = "";
        } else {
            params.status = paymentStatus;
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

        ViewTransactionsAction(apiParams, (response, error) => {
            console.log(response, error);
            if (response) {
                if (response.export_status === "pending") {
                    // Show toast message
                    const toastId = toast.info('Your export is being processed. Please wait...', {
                        autoClose: false,
                        closeOnClick: false,
                        closeButton: true,
                        position: "top-right",
                        hideProgressBar: false,
                        progress: undefined,
                        theme: "colored"
                    });

                    // Start polling for export status
                    const pollExportStatus = async (exportId) => {
                        let timeoutId;
                        
                        try {
                            // Set a timeout of 5 minutes (300000 ms)
                            const timeoutPromise = new Promise((_, reject) => {
                                timeoutId = setTimeout(() => {
                                    reject(new Error('Export timeout after 5 minutes'));
                                }, 300000);
                            });

                            const checkStatus = async () => {
                                // Wait for 5 seconds before making the next request
                                await new Promise(resolve => setTimeout(resolve, 5000));
                                
                                exportTransactionsAction(exportId, (responseTransaction, err) => {
                                    console.log(responseTransaction);
                                    if (responseTransaction && responseTransaction.data) {
                                        console.log(responseTransaction);
                                        if (responseTransaction.data.status == "completed") {
                                            clearTimeout(timeoutId); // Clear timeout
                                            console.log(timeoutId);

                                            // Download the completed export
                                            const downloadUrl = responseTransaction.data.file_path;
                                            const fileName = responseTransaction.data.file_name;
                                            
                                            if (downloadUrl) {
                                                const link = document.createElement('a');
                                                link.href = CONSTANT.API_BASE_URL + '/' + downloadUrl;
                                                link.download = fileName;
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                            }

                                            // Update toast to success
                                            toast.update(toastId, {
                                                render: 'Export completed and downloaded successfully!',
                                                type: toast.TYPE.SUCCESS,
                                                autoClose: 3000,
                                                closeButton: true,
                                                position: "top-right",
                                                hideProgressBar: false,
                                                progress: undefined,
                                                theme: "colored"
                                            });
                                            return true; // Stop polling
                                        } else if (responseTransaction.data.status == "failed") {
                                            clearTimeout(timeoutId); // Clear timeout
                                            // Update toast to error
                                            toast.update(toastId, {
                                                render: responseTransaction.data.error_message || 'Failed to process your export. Please try again.',
                                                type: toast.TYPE.ERROR,
                                                autoClose: 3000,
                                                closeButton: true,
                                                position: "top-right",
                                                hideProgressBar: false,
                                                progress: undefined,
                                                theme: "colored"
                                            });
                                            return true; // Stop polling
                                        }
                                    } else {
                                        // Handle case where response or response.data is null
                                        clearTimeout(timeoutId);
                                        toast.update(toastId, {
                                            render: 'Error checking export status. Please try again.',
                                            type: toast.TYPE.ERROR,
                                            autoClose: 3000,
                                            closeButton: true,
                                            position: "top-right",
                                            hideProgressBar: false,
                                            progress: undefined,
                                            theme: "colored"
                                        });
                                        return true; // Stop polling
                                    }
                                    return false; // Continue polling
                                });
                            };

                            // Race between timeout and status check
                            while (true) {
                                const shouldStop = await Promise.race([
                                    checkStatus(),
                                    timeoutPromise
                                ]);
                                
                                if (shouldStop) {
                                    break;
                                }
                            }

                        } catch (error) {
                            clearTimeout(timeoutId); // Clear timeout on error
                            console.error("Error polling export status:", error);
                            // Update toast to error
                            toast.update(toastId, {
                                render: error.message === 'Export timeout after 5 minutes' 
                                    ? 'Export timed out after 5 minutes. Please try again.'
                                    : 'An error occurred while checking export status. Please try again.',
                                type: toast.TYPE.ERROR,
                                autoClose: 3000,
                                closeButton: true,
                                position: "top-right",
                                hideProgressBar: false,
                                progress: undefined,
                                theme: "colored"
                            });
                        }
                    };

                    // Start polling with the export_id from response
                    pollExportStatus(response.export_id);
                } else if (response.export_status == "completed") {
                    exportTransactionsAction(response.export_id, (responseTransaction, err) => {
                        console.log(responseTransaction, err);
                        if (responseTransaction && responseTransaction.data) {
                            const downloadUrl = responseTransaction.data.file_path;
                            const fileName = responseTransaction.data.file_name;
                            if (downloadUrl) {
                                const link = document.createElement('a');
                                link.href = CONSTANT.API_BASE_URL + '/' + downloadUrl;
                                link.download = fileName;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                            }
                        } else {
                            toast.error('Failed to get export data. Please try again.', {
                                autoClose: 3000,
                                closeButton: true,
                                position: "top-right",
                                hideProgressBar: false,
                                progress: undefined,
                                theme: "colored"
                            });
                        }
                    });
                } else {
                    toast.error('Failed to process your export. Please try again.', {
                        autoClose: 3000,
                        closeButton: true,
                        position: "top-right",
                        hideProgressBar: false,
                        progress: undefined,
                        theme: "colored"
                    });
                }
            }
        });
    }

    function wrapText(text, maxLength = 80) {
        if (typeof text !== 'string') return text;
        return text.replace(new RegExp(`(.{1,${maxLength}})(\\s+|$)`, 'g'), '$1\n').trim();
    }

    const handleDownloadCSV = async () => {
        await downloadTransactions({
            ...tableState,
            withoutPagination: true,
        });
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
                                    new Date(new Date().setHours(7, 0, 0, 0)),  // ✅ 7:00 AM (Date object)
                                    new Date(new Date().setHours(22, 0, 0, 0))  // ✅ 7:00 PM (Date object)
                                ]}
                                onChange={(e) => {
                                    if (e === null) {
                                        setTimeFilter(null);
                                        const newState = { ...tableState };
                                        delete newState?.start_time;
                                        delete newState?.end_time;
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
                                placement="autoVerticalEnd"
                                defaultValue={[
                                    new Date(new Date().setHours(0, 0, 0, 0)),  // ✅ Today at 12:00 AM
                                    new Date(new Date().setHours(23, 59, 59, 999)) // ✅ Today at 11:59 PM
                                ]}
                                onChange={(e) => {
                                    if (e === null) {
                                        setDateFilter(null);
                                        const newState = { ...tableState };
                                        delete newState?.start_date;
                                        delete newState?.end_date;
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
                    </div>
                </div>

                <div className="d-flex flex-row flex-wrap mb-4 gap-3 justify-content-between align-items-center">
                    <div className="d-flex flex-row flex-wrap  gap-3">
                        <div className={`filter-pill ${(paymentStatus === 'All') ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('All');
                            // loadTransactions({
                            //     ...tableState,
                            //     status: 'All',
                            //     page: 1,
                            // })
                        }}>All</div>
                        <button className={`filter-pill ${activeFilter === 'paid' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('paid');
                            //     loadTransactions({
                            //         ...tableState,
                            //     status: 'paid',
                            //     page: 1,
                            // })
                        }}>Succeeded</button>
                        <button className={`filter-pill ${activeFilter === 'unpaid' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('unpaid');
                            //         loadTransactions({
                            //             ...tableState,
                            //     status: 'unpaid',
                            //     page: 1,
                            // })
                        }} >Unpaid</button>
                        <button className={`filter-pill ${activeFilter === 'cancelled' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('cancelled');
                            // loadTransactions({
                            //     ...tableState,
                            //     status: 'cancelled',
                            //     page: 1,
                            // })
                        }}>Cancelled</button>
                        <button className={`filter-pill ${activeFilter === 'draft' ? 'active' : ''}`} onClick={() => {
                            setPaymentStatus('draft');
                            // loadTransactions({
                            //     ...tableState,
                            //     status: 'draft',
                            //     page: 1,
                            // })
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