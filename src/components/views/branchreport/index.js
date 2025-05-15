import { useEffect, useState } from "react";
import BootstrapTable from "react-bootstrap-table-next";
import paginationFactory from "react-bootstrap-table2-paginator";
import moment from "moment";
import overlayFactory from 'react-bootstrap-table2-overlay';
import { ViewBranchReportDate, ViewBranchReportByDate } from "@/components/actions";
import Router from 'next/router';
import filterFactory, { textFilter } from 'react-bootstrap-table2-filter';
import StatsCard from "@/components/cards/StatsCard";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { json2csv } from 'json-2-csv';
import fileDownload from 'js-file-download';

function BranchReport() {
    const [date, setDate] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(20);
    const [tableState, setTableState] = useState({});
    const [salesData, setSalesData] = useState({});
    const pathName = usePathname();
    const user = useSelector(state => state.data.user);

    const loadDate = async (params) => {
        const apiParams = { ...params };
        
        setLoading(true);
        ViewBranchReportDate(apiParams,(response, error) => {
            if (response) {
                const formattedDates = response?.data?.map(date => ({
                    date: date
                })) || [];
                setDate(formattedDates);
                setTotal(parseInt(response.total) || 0);
                setPage(parseInt(response.current_page) || 1);
                setPerPage(parseInt(response.per_page) || 20);
                setSalesData(response || {});
                setLoading(false);
            } else {
                setLoading(false);
            }
        });
    }

    const redirectUrl = (date) => {
        if (pathName.match('/logistics/branchreport')) {
            Router.push(`/logistics/branchreport/${date}`)
        } else {
            Router.push(`/branchreport/${date}`)
        }
    };

    const columns = [
        {
            dataField: 'date',
            text: 'Date',
            sort: true,
            formatter: (cellContent, row) => {
                return (
                    <>
                        {moment(row?.date).format('DD-MM-YYYY')}
                    </>
                )
            }
        },
        {
            text: 'Download',
            dataField: null,
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        <button
                            className="btn btn-primary"
                            onClick={() => handleDownloadCSV(row)}
                        >
                            Download CSV
                        </button>
                    </div>
                );
            }
        },
        {
            text: 'View',
            dataField: null,
            formatter: (cellContent, row) => {
                return (
                    <div className=''>
                        <button
                            className="btn btn-primary"
                            onClick={() => redirectUrl(row.date)}
                        >
                            View
                        </button>
                    </div>
                );
            }
        }
    ];

    const handleDownloadCSV = async (row) => {
        const params = {
            date: row.date,
        };
        await downloadReport(params);
    }

    const downloadReport = async (params) => {
        ViewBranchReportByDate(params, (response, error) => {
            if (response) {
                const csvData = response.data.map(item => ({
                    "Date": moment(item.date).format("DD-MM-YYYY"),
                    "Branch Name": item.branch_name,
                    "Sign In": item.first_signin,
                    "Sign Out": item.last_signout,
                    "Total Working Time": item.total_working_time
                }));
                const csv = json2csv(csvData);
                fileDownload(csv, `${params.date}_branch_report.csv`);
            }
        });
    }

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

        if (type === 'filter') {
            data.page = 1;
        }

        if (type === 'sort') {
            data.sortField = newState.sortField;
            data.sortOrder = newState.sortOrder;
        }

        delete data.data;

        await loadDate({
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

    useEffect(() => {
        loadDate(tableState);
    }, [tableState]);

    return (
        <div className="mx-4">
            <div>
                <div className="d-flex flex-row flex-wrap my-3 gap-3 justify-content-between align-items-center">
                    <div className="d-flex flex-row flex-wrap gap-3">
                        <p className="fs-22 fw-bold mb-0">Report</p>
                    </div>
                </div>
            </div>
            <div>
                <div className="body table-responsive- user-table px-2" style={{ overflowX: 'unset' }}>
                    <BootstrapTable
                        bootstrap4={true}
                        loading={loading}
                        headerWrapperClasses="thead-light"
                        keyField='date'
                        data={date}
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
                            dataField: 'date',
                            order: 'desc'
                        }]}
                        onTableChange={onTableChange}
                    />
                </div>
            </div>
        </div>
    )
}

export default BranchReport;  