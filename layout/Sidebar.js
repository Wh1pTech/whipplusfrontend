import { ROLE } from "@/components/constants/AppConstant";
import Router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useUnreadNotificationCount } from "@/components/hooks/useUnreadNotificationCount";
import can from "@/components/store/can";

const Sidebar = ({ setShow, show, userData }) => {
    const [showMenu, setShowMenu] = useState(false);
    const [showNotificationMenu, setShowNotificationMenu] = useState(false);
    const [showAttendanceMenu, setShowAttendanceMenu] = useState(false);
    let router = useRouter();
    const pathName = router.asPath;
    const user = useSelector(state => state.data.user);
    const [usersData, setUsersData] = useState(userData || user);
    const unreadNotificationCount = useUnreadNotificationCount({
        enabled: usersData != null && usersData?.role !== ROLE.SUPERADMIN,
    });

    useEffect(() => {
        if (user) {
            setUsersData(user);
        }
    }, [user]);

    useEffect(() => {
        if (router.query.usersData && pathName.match('/customers')) {
            setShowMenu(true);
        }
        if (pathName.match('/attendance')) {
            setShowAttendanceMenu(true);
        }
    }, [router, pathName]);

    useEffect(() => {
        if (pathName.match('/newnotifications')) {
            setShowNotificationMenu(true);
        }
    }, [pathName]);


    return (
        <div style={{ zIndex: "9999999" }} className={`d-sm-block col-12 col-sm-4 col-md-3 col-xl-3 col-lg-3 px-0 bg-white ${show ? "position-absolute " : "d-none"}`}  >
            <div className="sidebar">
                <div className="d-flex flex-column align-items-center align-items-sm-start  text-white min-vh-100">
                    <span onClick={() => {
                        if (router.asPath != '/dashboard')
                            router.push('/dashboard');
                    }} className="d-flex align-items-center justify-content-center p-2 mb-md-0 me-md-auto bg-primary w-100 text-decoration-none">
                        <span className=" d-none- d-sm-inline- mx-auto">
                            <img alt="logo" src="/assets/images/Whip-logo.png" />
                        </span>
                        <div className="ms-auto my-auto d-sm-none cursor-pointer" onClick={(e) => { e.stopPropagation(); e.preventDefault(); setShow(false) }}>
                            X
                        </div>
                    </span>
                    <ul className="nav nav-pills w-100 mx-auto flex-column mb-sm-auto mb-0 align-items-start px-4 " id="menu">
                        <li className="nav-item">
                            <div className="input-group my-3">
                                <span className="input-group-text bg-white text-secordary" htmlFor="email" id="email">
                                    <i className="bi bi-search "></i>
                                </span>
                                <input type="search"
                                    name="search"
                                    id="search"
                                    className="form-control forgot border-left-none"
                                />
                            </div>
                        </li>
                        {usersData?.role == ROLE.SUPERADMIN && <li className="nav-item w-100">
                            <span onClick={() => {

                                if (router.asPath != '/dashboard')
                                    router.push('/dashboard');

                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/dashboard') && "active"}`} >
                                <div><i className="fs-4 bi bi-house me-2"></i></div>
                                <div className="ms-1  my-auto d-sm-inline">Dashboard</div>
                            </span>
                        </li>}

                        <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/customers?usersData=all')
                                    router.push('/customers?usersData=all');
                                setShowMenu(!showMenu)
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/customers') && "active"}`}>
                                <div> <i className="fs-4 bi bi-people me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Customers</div>
                            </span>
                            {showMenu && <ul className="my-3">
                                <li className="mb-2">
                                    <span onClick={() => {
                                        if (router.asPath != '/customers?usersData=all')
                                            router.push('/customers?usersData=all');
                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/customers') && (router.query.usersData === "all") && "active"}`}>
                                        All
                                    </span>
                                </li>
                                {usersData?.role == ROLE.SUPERADMIN && <li>
                                    <span onClick={() => {
                                        if (router.asPath != '/customers?usersData=pending')
                                            router.push('/customers?usersData=pending');
                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/customers') && (router.query.usersData === "pending") && "active"}`}>
                                        Request
                                    </span>
                                </li>}
                            </ul>}
                        </li>
                        <li className="nav-item w-100">
                            <span onClick={
                                () => {
                                    if (router.asPath != '/transaction')
                                        router.push('/transaction');
                                }
                            } className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/transaction') && "active"}`}>
                                <div> <i className="fs-4 bi bi-arrow-left-right me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Transaction</div></span>

                        </li>
                        {usersData?.role != ROLE.SUPERADMIN && <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/branch')
                                    router.push('/branch');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/branch') && "active"}`}>
                                <div> <i className="fs-4 bi bi-house-door me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Branch</div></span>
                        </li>}
                        <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/report')
                                    router.push('/report');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/report') && "active"}`}>
                                <div> <i className="fs-4 bi bi-bar-chart-fill me-2"></i></div>
                                <div className="ms-1 my-auto d-sm-inline">Report</div></span>
                        </li>
                        {usersData?.role != ROLE.SUPERADMIN && <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/category')
                                    router.push('/product');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/product') && "active"}`}>
                                <div> <i className="fs-4 bi bi-plus-square me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Product</div></span>
                        </li>}
                        {usersData?.role != ROLE.SUPERADMIN && <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/price')
                                    router.push('/price');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/price') && "active"}`}>
                                <div className="me-2" style={{ width: '24px', height: '24px' }}> <img className="fs-4" src="/assets/images/RM.png" /></div>
                                <div className="ms-1 my-auto  d-sm-inline">Pricing</div></span>
                        </li>}
                        <li className="nav-item w-100">
                            <span onClick={() => {
                                if (usersData?.role == ROLE.SUPERADMIN) {
                                    setShowNotificationMenu(!showNotificationMenu);
                                } else if (router.asPath != '/notification') {
                                    router.push('/notification');
                                }
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${(!!pathName.match('/notification') || !!pathName.match('/newnotifications')) && "active"}`}>
                                <div className="position-relative">
                                    <i className="fs-4 bi bi-bell me-2"></i>
                                    {unreadNotificationCount > 0 && (
                                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: "0.65rem", minWidth: "1.1rem" }}>
                                            {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                                        </span>
                                    )}
                                </div>
                                <div className="ms-1 my-auto d-sm-inline">Notification</div></span>
                            {usersData?.role == ROLE.SUPERADMIN && showNotificationMenu && (
                                <ul className="my-3">
                                    <li className="mb-2">
                                        <span onClick={() => {
                                            if (router.asPath != '/newnotifications/groups')
                                                router.push('/newnotifications/groups');
                                        }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/newnotifications/groups') && "active"}`}>
                                            User Groups
                                        </span>
                                    </li>
                                    <li className="mb-2">
                                        <span onClick={() => {
                                            if (router.asPath != '/newnotifications/send')
                                                router.push('/newnotifications/send');
                                        }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/newnotifications/send') && "active"}`}>
                                            Send Notification
                                        </span>
                                    </li>
                                    <li className="mb-2">
                                        <span onClick={() => {
                                            if (router.asPath != '/newnotifications/sent')
                                                router.push('/newnotifications/sent');
                                        }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/newnotifications/sent') && "active"}`}>
                                           All Notifications
                                        </span>
                                    </li>
                                </ul>
                            )}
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
                                            <ul className="my-2 ms-4">
                                                <li className="mb-2">
                                                    <span onClick={() => {
                                                        if (router.asPath != '/attendance')
                                                            router.push('/attendance');
                                                        setShow(false);
                                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/attendance') && !pathName.match('/attendance/list') && "active"}`}>
                                                        Branch
                                                    </span>
                                                </li>
                                                <li className="mb-2">
                                                    <span onClick={() => {
                                                        if (router.asPath != '/attendance/list')
                                                            router.push('/attendance/list');
                                                        setShow(false);
                                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/attendance/list') && "active"}`}>
                                                        List of Attendance
                                                    </span>
                                                </li>
                                            </ul>
                                        )}
                                    </li>
                                );
                            } else {
                                return (
                                    <li className="nav-item w-100">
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
                        <li className="nav-item w-100">
                            <span onClick={() => {
                                if (router.asPath != '/settings')
                                    router.push('/settings');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/settings') && "active"}`}>
                                <div> <i className="fs-4 bi bi-gear me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Settings</div></span>
                        </li>
                        <li className="nav-item w-100">
                            <a href="https://wa.me/+60173418030" target="_blank" rel="noopener noreferrer" className="cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row">
                                <div> <i className="fs-4 bi bi-whatsapp me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Support</div>
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </div >
    )
};
export default Sidebar;