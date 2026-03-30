import React, { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import BootstrapTable from 'react-bootstrap-table-next';
import paginationFactory from 'react-bootstrap-table2-paginator';
import filterFactory from 'react-bootstrap-table2-filter';
import overlayFactory from 'react-bootstrap-table2-overlay';
import { deleteCustomerAction, ViewLogisticsCustomersAction } from "@/components/actions";
import moment from "moment";
import DateRangePicker from 'rsuite/DateRangePicker';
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
    const [phoneDraft, setPhoneDraft] = useState('');
    const phoneDebounceRef = useRef(null);
    const tableBootstrapped = useRef(false);
    const tableStateRef = useRef(null);
    useEffect(() => {
        tableStateRef.current = tableState;
    }, [tableState]);

    const isCustomersAllDesign =
        router.query.usersData === 'all' && router.query.loginAs !== 'true';

    const loadData = useCallback((data) => {
        setLoading(true);
        const params = data ? { ...data } : {};
        const trimmed = phoneDraft.trim();
        if (trimmed) {
            params.phoneNumber = trimmed;
        }
        ViewLogisticsCustomersAction(params, (response, err) => {
            if (response) {
                setProperties(response?.data?.data);
                setTotal(response?.data?.total);
                setLoading(false);
            } else {
                setLoading(false);
                console.log(err);
            }
        });
    }, [phoneDraft]);

    const loadDataRef = useRef(loadData);
    useEffect(() => {
        loadDataRef.current = loadData;
    }, [loadData]);

    useEffect(() => {
        if (!tableState) return;
        const next = { ...tableState, page: 1 };
        if (timeFilter) {
            next.start_time = timeFilter[0];
            next.end_time = timeFilter[1];
        } else {
            delete next.start_time;
            delete next.end_time;
        }
        if (dateFilter) {
            next.start_date = new Date(dateFilter[0]).toISOString();
            next.end_date = new Date(dateFilter[1]).toISOString();
        } else {
            delete next.start_date;
            delete next.end_date;
        }
        setTableState(next);
        setPage(1);
        loadDataRef.current(next);
    }, [timeFilter, dateFilter]);

    const prevPhoneDraft = useRef(null);
    useEffect(() => {
        if (!tableBootstrapped.current) return;
        if (prevPhoneDraft.current === null) {
            prevPhoneDraft.current = phoneDraft;
            return;
        }
        if (prevPhoneDraft.current === phoneDraft) return;
        prevPhoneDraft.current = phoneDraft;
        if (phoneDebounceRef.current) clearTimeout(phoneDebounceRef.current);
        phoneDebounceRef.current = setTimeout(() => {
            const ts = tableStateRef.current;
            if (!ts) return;
            const next = { ...ts, page: 1 };
            setTableState(next);
            setPage(1);
            loadDataRef.current(next);
        }, 450);
        return () => {
            if (phoneDebounceRef.current) clearTimeout(phoneDebounceRef.current);
        };
    }, [phoneDraft]);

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
                    onClick: () => undefined
                }
            ]
        });
    };

    const formatPhone = (cell) => {
        if (cell == null || cell === '') return '';
        const s = String(cell).trim();
        if (s.startsWith('+')) return s;
        return `+${s}`;
    };

    const columns = [
        {
            dataField: 'id',
            text: '#',
            sort: true,
            headerFormatter: (col) => (
                <span>
                    {col.text}{' '}
                    <i
                        className={`bi bi-arrow-down-up ${isCustomersAllDesign ? 'lca-sort-icon' : ''}`}
                        style={!isCustomersAllDesign ? { opacity: 0.5, fontSize: '0.75rem' } : undefined}
                        aria-hidden="true"
                    />
                </span>
            ),
        },
        {
            dataField: 'name',
            text: 'Name',
        },
        {
            dataField: 'email',
            text: 'Email',
        },
        {
            dataField: 'phone_number',
            text: 'Phone Number',
            formatter: (cell) => formatPhone(cell),
        },
        {
            dataField: 'created_at',
            text: 'Created On',
            formatter: (cell, row) => moment(row.created_at).format('DD/MM/YYYY'),
        },
        {
            dataField: 'view',
            text: 'Action',
            isDummyField: true,
            csvExport: false,
            formatter: (cell, row) => (
                <div className="d-flex align-items-center flex-nowrap">
                    {canAccess('access', 'view customers') && (
                        <button
                            type="button"
                            className={`${isCustomersAllDesign ? 'lca-action-btn' : 'btn px-2 btn-white text-dark'}`}
                            onClick={() => router.push(`/logistics/customers/view/${row?.id}`)}
                            title="View"
                        >
                            {isCustomersAllDesign ? <i className="bi bi-eye" /> : 'View'}
                        </button>
                    )}
                    {canAccess('access', 'delete customers') && (
                        <button
                            type="button"
                            className={isCustomersAllDesign ? 'lca-action-btn' : 'btn px-2 btn-white btn-primary'}
                            onClick={() => handleDeleteCustomer(row?.id)}
                            title="Delete"
                        >
                            {isCustomersAllDesign ? <i className="bi bi-trash" /> : 'Delete'}
                        </button>
                    )}
                </div>
            ),
        },
    ];

    function capitalizeTitle() {
        const u = router.query.usersData;
        if (u === 'pending') return 'Request';
        return 'All';
    }

    const onTableChange = (type, newState) => {
        setLoading(true);
        let nextState = { ...newState };
        if (Number(nextState.page) === 0) {
            nextState.page = Number(nextState.page) + 1;
        }
        setPage(nextState.page);
        setSizePerPage(nextState.sizePerPage);
        let data = { ...nextState };
        data.per_page = nextState.sizePerPage;
        delete data.data;
        setTableState(data);
        tableBootstrapped.current = true;
        loadData(data);
    };

    const pageListRenderer = ({ pages, onPageChange }) => {
        const pageWithoutIndication = pages.filter(p => typeof p.page !== 'string');
        const currentPage = pages.find(p => p?.active)?.page;
        const totalPages = Math.max(1, Math.ceil(total / sizePerPage));

        if (totalPages > 7) {
            const mid = Math.floor(pageWithoutIndication.length / 2);
            pageWithoutIndication.splice(mid, 0, {
                page: null, active: false, disabled: true, title: '...'
            });
        }

        const renderPagesAll = () => pageWithoutIndication.map((p, index) => {
            if (p.title === '...' || (p.disabled && p.page == null)) {
                return <span key={index} className="lca-page-num is-ellipsis">...</span>;
            }
            return (
                <button
                    key={index}
                    type="button"
                    className={`lca-page-num ${p?.active ? 'is-active' : ''}`}
                    onClick={() => onPageChange(p.page)}
                    disabled={p.disabled}
                >
                    {p.title}
                </button>
            );
        });

        const renderPagesLegacy = () => pageWithoutIndication.map((p, index) => {
            if (p.title === '...' || (p.disabled && p.page == null)) {
                return <span key={index} className="mx-1">...</span>;
            }
            return (
                <button
                    key={index}
                    type="button"
                    style={{ backgroundColor: p?.active ? '#FFD6DF' : '' }}
                    className={`btn ${p?.active ? 'text-danger' : 'btn-outline-danger border border-white text-black'}`}
                    onClick={() => onPageChange(p.page)}
                    disabled={p.disabled}
                >
                    {p.title}
                </button>
            );
        });

        if (!isCustomersAllDesign) {
            return (
                <table className="">
                    <tbody>
                        <tr className="d-flex justify-content-between p-2 align-items-center">
                            <td>
                                <button
                                    className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                    onClick={() => {
                                        const num = pages.find(pa => pa?.active)?.page;
                                        if (num > 1) onPageChange(num - 1);
                                    }}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </button>
                            </td>
                            <td>
                                <div className="mx-3 d-flex flex-wrap gap-1">{renderPagesLegacy()}</div>
                            </td>
                            <td>
                                <button
                                    className="btn btn-white d-flex justify-content-center align-items-center gap-3 border"
                                    onClick={() => {
                                        const num = pages.find(pa => pa.active)?.page;
                                        if (num < totalPages) onPageChange(num + 1);
                                    }}
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            );
        }

        return (
            <div className="lca-pagination-row">
                <button
                    type="button"
                    className="lca-nav-btn"
                    onClick={() => {
                        const num = pages.find(pa => pa?.active)?.page;
                        if (num > 1) onPageChange(num - 1);
                    }}
                    disabled={currentPage === 1}
                >
                    {'<- Previous'}
                </button>
                <div className="lca-page-btns">{renderPagesAll()}</div>
                <button
                    type="button"
                    className="lca-nav-btn"
                    onClick={() => {
                        const num = pages.find(pa => pa.active)?.page;
                        if (num < totalPages) onPageChange(num + 1);
                    }}
                    disabled={currentPage === totalPages}
                >
                    {'Next ->'}
                </button>
            </div>
        );
    };

    const handleTimeChange = (range) => {
        if (range == null) {
            setTimeFilter(null);
            return;
        }
        const endHour = range[1].getHours().toString().padStart(2, '0');
        const endMinute = range[1].getMinutes().toString().padStart(2, '0');
        const endSecond = range[1].getSeconds().toString().padStart(2, '0');
        const startHour = range[0].getHours().toString().padStart(2, '0');
        const startMinute = range[0].getMinutes().toString().padStart(2, '0');
        const startSecond = range[0].getSeconds().toString().padStart(2, '0');
        const start = `${startHour}:${startMinute}:${startSecond}`;
        const end = `${endHour}:${endMinute}:${endSecond}`;
        setTimeFilter([start, end]);
    };

    const handleDateChange = (range) => {
        if (range == null) {
            setDateFilter(null);
            return;
        }
        const a = new Date(range[0]);
        const b = new Date(range[1]);
        a.setDate(a.getDate() + 1);
        b.setDate(b.getDate() + 1);
        a.setHours(0, 0, 0, 0);
        b.setHours(0, 0, 0, 0);
        setDateFilter([a, b]);
    };

    const handleSizePerPageChange = (e) => {
        const n = Number(e.target.value, 10);
        setSizePerPage(n);
        if (!tableState) return;
        const next = { ...tableState, page: 1, sizePerPage: n, per_page: n };
        setTableState(next);
        setPage(1);
        loadData(next);
    };

    const tableEl = (
        <BootstrapTable
            bootstrap4
            keyField="id"
            loading={loading}
            data={properties}
            columns={columns}
            headerWrapperClasses={isCustomersAllDesign ? 'thead-lca' : 'thead-light'}
            tableClasses={isCustomersAllDesign ? 'table align-middle' : undefined}
            pagination={paginationFactory({
                pageListRenderer,
                hideSizePerPage: true,
                page,
                sizePerPage,
                totalSize: total,
            })}
            filter={isCustomersAllDesign ? undefined : filterFactory()}
            filterPosition="top"
            noDataIndication={() => <p className="fw-bold fs-22 mb-0">No data found</p>}
            defaultSorted={[{ dataField: 'created_at', order: 'desc' }]}
            overlay={overlayFactory()}
            onTableChange={onTableChange}
            remote={{
                filter: !isCustomersAllDesign,
                pagination: true,
                sort: true,
                cellEdit: false,
            }}
            wrapperClasses={isCustomersAllDesign ? 'lca-table-wrap' : undefined}
        />
    );

    if (!isCustomersAllDesign) {
        return (
            <div className="">
                <p className="fs-22 fw-bold">Customers - {capitalizeTitle()}</p>
                <div className="my-5 d-flex gap-3 align-items-center flex-wrap">
                    <div className="d-flex gap-2 justify-content-center align-items-center">
                        <span>Time:</span>
                        <DateRangePicker
                            ranges={['Today']}
                            format="HH:mm:ss"
                            onChange={handleTimeChange}
                        />
                    </div>
                    <div className="d-flex gap-2 justify-content-center align-items-center">
                        <span>Date:</span>
                        <DateRangePicker onChange={handleDateChange} />
                    </div>
                </div>
                <div className="body table-responsive user-table px-2" style={{ overflowX: 'unset' }}>
                    {tableEl}
                </div>
            </div>
        );
    }

    return (
        <div className="logistics-customers-all-page">
            <div className="lca-card">
                <h1 className="lca-title">Customers - {capitalizeTitle()}</h1>

                <div className="lca-toolbar">
                    <div className="lca-field lca-field--time">
                        <label className="lca-label" htmlFor="lca-time-range">Time:</label>
                        <div className="lca-input-wrap">
                            <i className="bi bi-clock lca-input-icon" aria-hidden="true" />
                            <DateRangePicker
                                id="lca-time-range"
                                className="lca-rs-daterange"
                                ranges={['Today']}
                                format="HH:mm:ss"
                                placeholder="HH:mm:ss ~ HH:mm:ss"
                                cleanable
                                caretAs={null}
                                onChange={handleTimeChange}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>
                    <div className="lca-field lca-field--date">
                        <label className="lca-label" htmlFor="lca-date-range">Date:</label>
                        <div className="lca-input-wrap">
                            <i className="bi bi-calendar3 lca-input-icon" aria-hidden="true" />
                            <DateRangePicker
                                id="lca-date-range"
                                className="lca-rs-daterange"
                                format="dd/MM/yyyy"
                                placeholder="dd/MM/yyyy ~ dd/MM/yyyy"
                                cleanable
                                caretAs={null}
                                onChange={handleDateChange}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>
                    <div className="lca-field lca-field--phone">
                        <label className="lca-label" htmlFor="lca-phone">Phone Number:</label>
                        <input
                            id="lca-phone"
                            type="text"
                            className="lca-phone-input"
                            placeholder="Enter phone number..."
                            value={phoneDraft}
                            onChange={(e) => setPhoneDraft(e.target.value)}
                            autoComplete="tel"
                        />
                    </div>
                    <div className="lca-field lca-field--show">
                        <label className="lca-label" htmlFor="lca-page-size">Show:</label>
                        <select
                            id="lca-page-size"
                            className="lca-show-select"
                            aria-label="Rows per page"
                            value={sizePerPage}
                            onChange={handleSizePerPageChange}
                        >
                            {[10, 25, 50, 100].map((n) => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="body table-responsive user-table px-0 lca-table-scroll">
                    {tableEl}
                </div>
            </div>
        </div>
    );
}

export default Customer;
