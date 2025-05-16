import { useEffect, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import overlayFactory from 'react-bootstrap-table2-overlay';
import DateRangePicker from 'rsuite/DateRangePicker';
import { deleteTransactionsAction, ViewStroesAction, ViewTransactionsAction } from "@/components/actions";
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
        if (paymentStatus==="All") {
            params.status = "";
        }else{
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
                return (<>{row?.user?.branch?.store_id ?? "N/A"}</>)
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
        if ((selectedOptions.length > 0)||paymentStatus) {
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

    const csvHeaders = [
        "Id",
        "Order Number",
        "Tracking Number",
        "Amount",
        "Bank Name",
        "Bank Account Name",
        "Bank Account Number",
        "Payment Method",
        "Customer Name",
        "Store ID",
        "Date",
    ];
    const getDeliveryType = (order) => {
    if(!order?.shipping_address||!order?.receiving_address){
        return "Local";
    }
    if(order?.shipping_address?.country === order?.receiving_address?.country){
        return "Local";
    }else{
        return "Delivery";
    }
}
  
    const downloadTransactions = async (params) => {

        if (selectedOptions.length > 0) {
            params.payment_method = selectedOptions;
        }
        if (paymentStatus === "All" ) {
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
            if (response) {
                const csvData = [];

                console.log(" ***** LEGHTN ", response.data.length, response.data.reduce((prev, next) => prev + parseFloat(next.amount), 0));

                response.data.forEach((row) => {

                    const products  = row?.order?.carts || [];

                    const productPrice = products.length > 0 ? products.reduce((prev, item) => prev + (item.price * item.quantity), 0): 0;

                
                    const baseData = {
                        "Date": moment(row?.updated_at).format("DD/MM/YYYY"),
                        "Store Name": row?.user?.branch?.business_name || "",
                        "Branch ID": row?.branch?.ninja_branch_id || "",
                        "Store ID": row?.branch?.store_id || "",
                        "Product Name":  row?.order?.carts[0]?.product?.title || 'Delivery',
                        "Product SKU": row?.order?.carts[0]?.product?.sku || '',
                        "Order Number": row?.order?.order_number || "",
                        "Tracking Number": row?.status === "draft" ? "Draft" : row?.order?.ninja_order_id || "",
                        "Delivery Type": getDeliveryType(row?.order),
                        "Billing Zone": locationsOption.find(option => option.value === row?.order?.receiving_address?.zip_code?.region)?.label || "",
                        "Quantity": "",
                        "Product Price": "",
                        "Gross Amount": `RM ${row?.amount || "0.00"}`,
                        "SST amount": "",
                        "Discount": row?.order?.discount_amount || "0",
                        "COD Fees": (row?.order?.payment_method_amount > "0.00") ? row.order.payment_method_amount : 0 || "0",
                        "COD Value": row?.order?.receiving_address?.country === 'SG' ? row?.order?.receiving_address?.cod_collection_value || 0 : row?.order?.receiving_address?.cod_price || 0,
                        "Amount": `RM ${row?.amount ? (row.amount - productPrice).toFixed(2) : "0.00"}`,
                        "Net Amount": `RM ${row?.amount || "0.00"}`,
                        "Payment Method": row?.status === "draft" ? "" : paymentTypeOptions.find((option) => option.value === row?.payment_method)?.label || "",
                        "Insurance Value": row?.order?.insurance_value || "0",
                        "Insurance Amount": row?.order?.insurance_amount || "0",
                        "Order Status": row?.status || "",
                        "Rounding Amount": `RM ${parseFloat(row?.order?.payment_method_amount) > 0 ? parseFloat(row?.order?.cod_round_off) :  parseFloat(row?.order?.round_off) ?  parseFloat(row?.order?.round_off) : "0"}`,
                        "Customer Name": row?.customeraddressshipping_name || "",
                        "Bank Name": row?.customeraddressshipping_bank_name || "",
                        "Bank Account Name": row?.customeraddressshipping_bank_account_name || "",
                        "Bank Account Number": row?.customeraddressshipping_bank_account_number || "",
                        "SSM": row?.order?.receiving_address?.ssm || "",
                        "IC": row?.order?.receiving_address?.ic || "",
                      //  "Total": row?.amount
                    };

                    const cartsData = row?.order?.carts.length > 0 ? row?.order?.carts.filter(item => item.price > 0): [];

                    if (row?.order?.carts && cartsData.length > 0 && row?.order?.ninja_order_id) {
                        // First row with all data

                        let sstAmount = 0;

                        let amount = row?.order?.shipping_price ? parseFloat((row?.order?.shipping_price)) : 0

                        console.log(" ***** row?.amount ",row?.amount, amount, productPrice);

                        if(parseFloat(row?.order?.payment_method_amount) > 0 ){
                                amount = amount+ parseFloat(row.order.payment_method_amount - productPrice);
                        }

                        if(row?.order?.insurance_amount){
                            amount = parseFloat(amount) + parseFloat(row?.order?.insurance_amount)
                        }

                        if (row?.order?.receiving_address?.country != 'SG') {
                            sstAmount = (row?.branch?.tax * (amount)/100) || 0;
                        }

                     

                        let roundOff = parseFloat(row?.order?.payment_method_amount) > 0 ? parseFloat(row?.order?.cod_round_off) :  parseFloat(row?.order?.round_off) ?  parseFloat(row?.order?.round_off) : 0;

                        let netAmount = (+(amount + sstAmount + roundOff).toFixed(2));

                        csvData.push({
                            ...baseData,
                            "Product Name": "Delivery",
                            "Product SKU": row?.order?.carts[0]?.product?.sku || "",
                            "Quantity": "1",
                            "Product Price":`RM ${row?.amount ? (amount).toFixed(2) : "0.00"}`,
                            "Amount":`RM ${amount.toFixed(2)}`,
                            "Gross Amount": `RM ${amount.toFixed(2)}`,
                            "SST amount": `RM ${row?.order?.receiving_address?.country != 'SG' ? (sstAmount.toFixed(2)) || 0 : 0}`,
                            "Net Amount": `RM ${netAmount}`,
                          
                        });
                        
                        // Additional rows with only product details
                        for (let i = 0; i < cartsData.length; i++) {
                            let sstAmount = 0;
                            if (row?.order?.receiving_address?.country != 'SG') {
                                sstAmount = (row?.branch?.tax * (cartsData[i]?.price * cartsData[i]?.quantity)/100) || 0;
                            }

                            let amount = cartsData[i]?.price * cartsData[i]?.quantity || 0;

                            let netAmount = (+(sstAmount + amount).toFixed(2))

                            csvData.push({
                                "Date": "",
                                "Store Name": "",
                                "Branch ID": "",
                                "Store ID": "",
                                "Product Name": cartsData[i]?.product?.title || "",
                                "Product SKU": cartsData[i]?.product?.sku || "",
                                "Order Number": row?.order?.order_number || "",
                                "Order Status": row?.status || "",
                                "Tracking Number": "",
                                "Delivery Type": "",
                                "Billing Zone": "",
                                "Quantity": cartsData[i]?.quantity || "0",
                                "Product Price": `RM ${cartsData[i]?.price || 0}`,
                               
                             
                                "Discount": "",
                                "COD Fees": "",
                                "COD Value": "",
                                "Amount":`RM ${cartsData[i]?.price}`,
                                "Gross Amount": `RM ${amount}`,
                                "SST amount": `RM ${sstAmount.toFixed(2)}`,
                                "Net Amount":`RM ${netAmount}`,
                               "Payment Method": row?.status === "draft" ? "" : paymentTypeOptions.find((option) => option.value === row?.payment_method)?.label || "",
                                "Customer Name": "",
                                "Bank Name": "",
                                "Bank Account Name": "",
                                "Bank Account Number": "",
                                "Insurance Value" : "",
                                "Insurance Amount": "",
                                "Rounding Amount": "",
                                "SSM": "",
                                "IC": "",
                            });
                        }
                    } else {
            
                            for(let i = 0; i < row?.order?.carts.length; i++){

                                const clonedBase = {...baseData};

                                let amount = row?.order?.carts[i]?.price * row?.order?.carts[i]?.quantity || 0;

                                console.log(" ***** ow?.order?.ninja_order_id ", row?.order?.ninja_order_id, row?.order?.shipping_price);

                                if(parseFloat(row?.order?.shipping_price) && (i === 0)){
                                    amount = amount + parseFloat(row?.order?.shipping_price);
                                }

                                if(parseFloat(row?.order?.payment_method_amount) > 0 &&  (i === 0)){
                                    amount = amount + parseFloat(row.order.payment_method_amount);
                                }


                                if(row?.order?.insurance_amount && (i === 0)){
                                    amount = parseFloat(amount) + parseFloat(row?.order?.insurance_amount)
                                }

                                let sstAmount = 0;

                                if (row?.order?.receiving_address?.country != 'SG') {
                                    sstAmount = +(row?.branch?.tax * (amount)/100).toFixed(2) || 0;
                                }
    

                                let roundOff = parseFloat(row?.order?.payment_method_amount) > 0 ? parseFloat(row?.order?.cod_round_off) :  parseFloat(row?.order?.round_off) ?  parseFloat(row?.order?.round_off) : 0;

                                if(i > 0){
                                    roundOff = 0;
                                //    clonedBase.Total = 0;
                                    clonedBase["Rounding Amount"] = 'RM 0';
                                }

                                let netAmount = (+(amount + sstAmount + roundOff).toFixed(2));
                                
                                console.log(" ****  netAmount ", roundOff, netAmount, sstAmount, amount, row?.order?.insurance_amount, row.order.payment_method_amount, row?.order?.shipping_price, (amount + sstAmount));

                                
                                clonedBase["Product Name"] = row?.order?.carts[i]?.product?.title || "";
                                clonedBase["Product SKU"] = row?.order?.carts[i]?.product?.sku || "";
                                clonedBase["Quantity"] = row?.order?.carts[i]?.quantity || "0";
                                clonedBase["Product Price"] = `RM ${row?.order?.carts[i]?.price || 0}`;

                                clonedBase.Amount = `RM ${row?.order?.carts[i]?.price || parseFloat(row?.order?.shipping_price) || 0}`;
                                clonedBase["Gross Amount"] = `RM ${amount.toFixed(2)}`;
                                clonedBase["SST amount"] = row?.order?.receiving_address?.country != 'SG' ?`RM ${sstAmount.toFixed(2)}` : 0;
                                clonedBase["Net Amount"] = `RM ${netAmount}`;
                                
                                csvData.push(clonedBase);
                            }
                    }
                });


                const grouped = Object.groupBy(csvData, item => item["Order Number"]);

                // let arr = [];
                // Object.keys(grouped).forEach((key, index) => {
                //     let orders = grouped[key];
                //       let total =  orders.reduce((prev, next) => prev + parseFloat(next["Net Amount"].replace("RM ","")), 0)
                //     if(total.toFixed(2) != orders[0].Total){
                //         arr.push([orders]);
                //     }

                // })


                //    console.log(" ***** FINAL ", arr);
                const wrappedData = csvData.map(obj =>
                    Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, wrapText(value)]))
                  );
                let options = { delimiter: {
                    wrap: '"', // wraps fields with quotes
                  }}
                const csv = json2csv(wrappedData, options);
                fileDownload(csv, "transactions.csv");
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
                        noDataIndication={() =>  <p className="fw-bold fs-22 mb-0">No data found</p> }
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