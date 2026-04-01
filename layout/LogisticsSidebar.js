import { LogoutAction, profile } from "@/components/actions";
import { getSelectedPort, selectECRPort } from "@/components/actions/ECRActions";
import { ROLE } from "@/components/constants/AppConstant";
import Router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import LoginAsModal from "@/components/modals/LoginAsModal";
import PosClosingCashModal from "@/components/modals/PosClosingCashModal";
import PortSelectionModal from "@/components/modals/PortSelectionModal";
import can from "@/components/store/can";
import { useUnreadNotificationCount } from "@/components/hooks/useUnreadNotificationCount";

/** Served from /public — place file at public/assets/newdesign/Whip-logo-white 3.png */
const WHIP_LOGO_WHITE_SRC = "/assets/newdesign/Whip-logo-white%203.png";

const LogisticsSidebar = ({ userData }) => {
    let router = useRouter();
    const [showMenu, setShowMenu] = useState(false);
    const [showAttendanceMenu, setShowAttendanceMenu] = useState(false);
    const [showLoginAsModal, setShowLoginAsModal] = useState(false);
    const [showClosingModal, setShowClosingModal] = useState(false);
    const [showPortModal, setShowPortModal] = useState(false);
    const [selectedPort, setSelectedPort] = useState(null);
    const pathName = router.asPath;
    const isLogisticsCustomersAll =
        router.pathname === "/logistics/customers" &&
        router.query.usersData === "all" &&
        router.query.loginAs !== "true";
    const isLogisticsCustomerView = router.pathname === "/logistics/customers/view/[id]";
    const isLogisticsTransactionPage =
        router.pathname === "/logistics/transaction" ||
        router.pathname === "/logistics/transaction/[id]";
    const isLogisticsReportPage =
        router.pathname === "/logistics/report" ||
        router.pathname === "/logistics/report/[id]";
    const isLogisticsPosHeader =
        isLogisticsCustomersAll ||
        isLogisticsCustomerView ||
        isLogisticsTransactionPage ||
        isLogisticsReportPage;
    const dispatch = useDispatch();
    const user = useSelector(state => state.data.user);
    const token = localStorage.getItem('auth_token');
    const notAccessibleMenu = localStorage.getItem('active_user_id');

    const [usersData, setUsersData] = useState(userData || user);
    const unreadNotificationCount = useUnreadNotificationCount({
        enabled: usersData != null && usersData?.role !== ROLE.SUPERADMIN,
    });

    useEffect(() => {
        if (router.query.usersData && pathName.match('/customers') && !(pathName.match('/logistics/customers?loginAs=true'))) {
            setShowMenu(true);
        } else {
            setShowMenu(false);
        }
        if (pathName.match('/attendance')) {
            setShowAttendanceMenu(true);
        }
    }, [router, pathName]);

    useEffect(() => {
        if (user) {
            setUsersData(user);
        }
    }, [user]);

    useEffect(() => {
        if (!token) {
            LogoutAction(dispatch);
        }
    }, [token]);

    // Port checking functions
    const checkSelectedPort = () => {
        try {
            getSelectedPort((response, error) => {
                if (error) {
                    // API error - show toast notification
                    // toast.error(error.message || 'Failed to connect to ECR API. Please check terminal connection.');
                    return;
                }

                if (response && response.selected_port && response.is_configured) {
                    // Port is already selected, test it
                    testPort(response.selected_port)
                }
            })
        } catch (error) {
            console.error('Error in checkSelectedPort:', error);
            toast.error('Failed to check terminal port. Please check terminal connection.');
        }
    }

    const testPort = (port) => {
        selectECRPort({ port: port }, (response, error) => {
            if (error) {
                // Port test failed - show toast
                // toast.error(error.message || 'Port test failed. Please select a new port.');
                return;
            }

            if (response && response.status === 'success') {
                setSelectedPort(port)
            }
        })
    }

    // Check port on page reload, not on component render
    useEffect(() => {
        // Only run on client side
        if (typeof window === 'undefined') return;

        // Check if this is a page reload
        try {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation && navigation.type === 'reload') {
                // Only run on actual page reload
                // Use setTimeout to ensure this runs after component is mounted
                setTimeout(() => {
                    try {
                        checkSelectedPort();
                    } catch (error) {
                        console.error('Error in checkSelectedPort:', error);
                        toast.error('Failed to check terminal port. Please check terminal connection.');
                    }
                }, 100);
            }
        } catch (error) {
            console.error('Error checking selected port:', error);
            toast.error('Failed to check terminal port. Please check terminal connection.');
        }
    }, []);

    const showMenuOptions = () => {
        if (usersData && (!usersData?.parent_branch_id || (usersData?.parent_branch_id == usersData?.branch_id))) {
            return true;
        } else {
            return false;
        }
    };

    const handleShowLoginAsModal = () => {
        setShowLoginAsModal(true);
    };

    const handleShowPosCashClosingModal = () => {
        setShowClosingModal(true);
    };

    useEffect(() => {
        if (showLoginAsModal) {
            const modalElement = document.getElementById('loginAsModal');
            const modal = new bootstrap.Modal(modalElement);
            modal.show();

            // Add event listener for modal hidden event
            modalElement.addEventListener('hidden.bs.modal', () => {
                setShowLoginAsModal(false);
            });

            // Cleanup event listener when component unmounts
            return () => {
                modalElement.removeEventListener('hidden.bs.modal', () => {
                    setShowLoginAsModal(false);
                });
            };
        }
    }, [showLoginAsModal]);
    return (
        <div>
            <div
                className={`position-fixed w-100 ${isLogisticsPosHeader ? "logistics-pos-header-shell" : "bg-white z-3"}`}
            >
                <div className={`d-flex flex-row align-items-center ${isLogisticsPosHeader ? "logistics-pos-topbar" : "gap-3"}`}>
                    <i
                        className={`bi bi-list ${isLogisticsPosHeader ? "logistics-pos-hamburger" : "fs-3 text-primary"}`}
                        role="button"
                        data-bs-toggle="offcanvas"
                        data-bs-target="#offcanvasScrolling"
                        aria-controls="offcanvasScrolling"
                    />
                    {isLogisticsPosHeader ? (
                        <>
                            <div className="logistics-pos-brand">
                                <div className="logistics-pos-logo" aria-hidden="true">
                                    <img
                                        src={WHIP_LOGO_WHITE_SRC}
                                        alt=""
                                        className="logistics-pos-logo-img"
                                    />
                                </div>
                                <p className="logistics-pos-title mb-0">
                                    <span className="logistics-pos-title-bold">POS </span>
                                    <span className="logistics-pos-title-semibold"> Logistic</span>
                                    <span className="logistics-pos-title-rest"> System</span>
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className=" fs-30 fw-semibold text-primary pb-1" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasScrolling" aria-controls="offcanvasScrolling">{usersData ? usersData?.branch?.business_name : usersData?.name}</div>
                            {Router.asPath.match(/^\/logistics\/menu\/(.+)$/) && <button className='ms-auto btn btn-danger mx-4' onClick={() => router.push('/logistics/menu')}>Dashboard</button>}
                        </>
                    )}
                </div>
                <div className="offcanvas  offcanvas-start logistics-sidebar" data-bs-scroll="false" data-bs-backdrop="true" tabIndex="-1" id="offcanvasScrolling" aria-labelledby="offcanvasScrollingLabel">
                    <div className="logistics-sidebar-top">
                        <button
                            type="button"
                            className="logistics-sidebar-top-toggle"
                            data-bs-dismiss="offcanvas"
                            aria-label="Close sidebar"
                        >
                            <i className="bi bi-list" aria-hidden="true" />
                        </button>
                        <div className="logistics-sidebar-top-logo" aria-hidden="true">
                            <img
                                src={WHIP_LOGO_WHITE_SRC}
                                alt=""
                                className="logistics-sidebar-top-logo-img"
                            />
                        </div>
                    </div>
                    <div className="offcanvas-body overflow-y-auto">
                        <ul className="nav nav-pills w-100 mx-auto mt-3 flex-column mb-sm-auto mb-0 align-items-start list-unstyled" id="menu">
                            {can('access', 'create orders') && usersData?.role == ROLE.LOGISTICS && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/menu')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/menu') && "active"}`} >
                                    <div><i className="fs-4 bi bi-grid me-2"></i></div>
                                    <div className="ms-1  my-auto d-sm-inline">Menu</div>
                                </span>
                            </li>}
                            {!notAccessibleMenu && can('access', 'view customers') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => {
                                    Router.push('/logistics/customers?usersData=all');
                                    setShowMenu(!showMenu)
                                }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/customers') && !(router.query.loginAs === "true") && "active"}`}>
                                    <div> <i className="fs-4 bi bi-people me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Customers</div>
                                </span>
                                {showMenu && <ul className="my-3 ms-3 list-unstyled">
                                    <li className="mb-2" data-bs-dismiss="offcanvas" aria-label="Close">
                                        <span onClick={() => Router.push('/logistics/customers?usersData=all')} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/logistics/customers') && (router.query.usersData === "all") && "active"}`}>
                                            All
                                        </span>
                                    </li>
                                    {usersData?.role === ROLE.SUPERADMIN && <li data-bs-dismiss="offcanvas" aria-label="Close">
                                        <span onClick={() => Router.push('/logistics/customers?usersData=pending')} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/logistics/customers') && (router.query.usersData === "pending") && "active"}`}>
                                            Request
                                        </span>
                                    </li>}
                                </ul>}
                            </li>}
                            {can('access', 'view transactions') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/transaction')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/transaction') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-arrow-repeat me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Transaction</div></span>

                            </li>}
                            {can('access', 'view sales report') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/report')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/report') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-bar-chart-fill me-2"></i></div>
                                    <div className="ms-1 my-auto d-sm-inline">Report</div></span>
                            </li>}
                            {showMenuOptions() && can('access', 'view branches') && !notAccessibleMenu && < li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/branch')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/branch') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-geo-alt me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Branch</div></span>
                            </li>}
                            {can('access', 'switch branches') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => { Router.push(`${router?.pathname}?loginAs=true`); handleShowLoginAsModal() }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/customers') && (router.query.loginAs === "true") && "active"}`}>
                                    <div> <i className="fs-4 bi bi-key me-2"></i></div>
                                    <div className="ms-1 my-auto d-sm-inline">Switch Branch</div></span>
                            </li>}
                            {can('access', 'invite users') && < li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/user_branch')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/user_branch') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-person-plus me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Invite User</div></span>
                            </li>}
                            {showMenuOptions() && can('access', 'view products') && <><li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/product')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/product') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-box-seam me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Product</div></span>
                            </li>
                                {/* {!notAccessibleMenu && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                    <span onClick={() => Router.push('/logistics/price')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/price') && "active"}`}>
                                        <div className="me-2" style={{ width: '24px', height: '24px' }}> <img className="fs-4" src="/assets/images/RM.png" /></div>
                                        <div className="ms-1 my-auto  d-sm-inline">Pricing</div></span>
                                </li>} */}
                            </>}
                            <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/notification')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/notification') && "active"}`}>
                                    <div className="position-relative">
                                        <i className="fs-4 bi bi-bell me-2"></i>
                                        {unreadNotificationCount > 0 && (
                                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: "0.65rem", minWidth: "1.1rem" }}>
                                                {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                                            </span>
                                        )}
                                    </div>
                                    <div className="ms-1 my-auto d-sm-inline">Notification</div></span>
                            </li>
                            {(() => {
                                if (!can('access', 'access attendance')) {
                                    return null;
                                }

                                const branchAttendanceEnabled = usersData?.branch?.attendance_enabled ?? true;
                                if (usersData?.branch_id && !branchAttendanceEnabled) {
                                    return null;
                                }

                                const isAdminUser = can('access', 'switch attendance on off') && can('access', 'view branch attendance');

                                if (isAdminUser) {
                                    return (
                                        <li className="nav-item w-100">
                                            <span onClick={() => {
                                                setShowAttendanceMenu(!showAttendanceMenu);
                                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/attendance') && "active"}`}>
                                                <div> <i className="fs-4 bi bi-clock-history me-2"></i></div>
                                                <div className="ms-1 my-auto  d-sm-inline">Attendance</div>
                                                <div className="ms-auto">
                                                    <i className={`bi bi-chevron-${showAttendanceMenu ? 'up' : 'down'}`}></i>
                                                </div>
                                            </span>
                                            {showAttendanceMenu && (
                                                <ul className="my-2 ms-3 list-unstyled">
                                                    <li className="mb-2">
                                                        <span onClick={() => {
                                                            if (router.asPath != '/attendance')
                                                                router.push('/attendance');
                                                        }} data-bs-dismiss="offcanvas" aria-label="Close" className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/attendance') && !pathName.match('/attendance/list') && "active"}`}>
                                                            Branch
                                                        </span>
                                                    </li>
                                                    <li className="mb-2">
                                                        <span onClick={() => {
                                                            if (router.asPath != '/attendance/list')
                                                                router.push('/attendance/list');
                                                        }} data-bs-dismiss="offcanvas" aria-label="Close" className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/attendance/list') && "active"}`}>
                                                            List of Attendance
                                                        </span>
                                                    </li>
                                                </ul>
                                            )}
                                        </li>
                                    );
                                } else {
                                    return (
                                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                            <span onClick={() => {
                                                if (router.asPath != '/attendance')
                                                    router.push('/attendance');
                                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/attendance') && "active"}`}>
                                                <div> <i className="fs-4 bi bi-clock-history me-2"></i></div>
                                                <div className="ms-1 my-auto  d-sm-inline">Attendance</div>
                                            </span>
                                        </li>
                                    );
                                }
                            })()}
                            {can('access', 'view settings') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => Router.push('/logistics/settings')} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/logistics/settings') && "active"}`}>
                                    <div> <i className="fs-4 bi bi-gear me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Settings</div></span>
                            </li>}
                            <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => setShowPortModal(true)} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row`}>
                                    <div> <i className={`fs-4 bi ${selectedPort ? 'bi-check-circle-fill text-success' : 'bi-exclamation-triangle-fill text-warning'} me-2`}></i></div>
                                    <div className="ms-1 my-auto d-sm-inline">
                                        Terminal Port {selectedPort && <span className="small text-muted">({selectedPort})</span>}
                                    </div>
                                </span>
                            </li>
                            <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <a href="https://wa.me/+60173418030" target="_blank" rel="noopener noreferrer" className="cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row">
                                    <div> <i className="fs-4 bi bi-whatsapp me-2"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Support</div>
                                </a>
                            </li>
                            {can('access', 'close your day') && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => handleShowPosCashClosingModal()} className="cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ">
                                    <div><i className="fs-4 me-2 bi bi-box-arrow-right"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Close your day</div></span>
                            </li>}
                            <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                                <span onClick={() => LogoutAction(dispatch)} className="cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ">
                                    <div><i className="fs-4 me-2 bi bi-box-arrow-right"></i></div>
                                    <div className="ms-1 my-auto  d-sm-inline">Sign Out</div></span>
                            </li>
                        </ul>
                    </div>
                </div>

            </div >
            {showLoginAsModal && <LoginAsModal show={showLoginAsModal} onClose={() => setShowLoginAsModal(false)} />}
            {showClosingModal && <PosClosingCashModal show={showClosingModal} onClose={() => setShowClosingModal(false)} data={localStorage.getItem('pos_balance') ? JSON.parse(localStorage.getItem('pos_balance')) : {}} />}
            {showPortModal && <PortSelectionModal
                show={showPortModal}
                onClose={() => setShowPortModal(false)}
                onPortSelected={(port) => {
                    setSelectedPort(port);
                    setShowPortModal(false);
                }}
            />}
        </div>

    )
};
export default LogisticsSidebar;