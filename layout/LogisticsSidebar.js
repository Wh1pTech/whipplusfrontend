import { LogoutAction, profile } from "@/components/actions";
import { ROLE } from "@/components/constants/AppConstant";
import { PROFILE_KEY } from "@/components/constants/AuthConstant";
import Router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { setUser } from "@/redux/auth/user.slice";
import { useDispatch, useSelector } from "react-redux";


const LogisticsSidebar = () => {
    let router = useRouter();
    const [showMenu, setShowMenu] = useState(false);
    const pathName = router.asPath;
    const dispatch = useDispatch();
    const user = useSelector(state => state.user);

    const [userData, setUserData] = useState({});

    useEffect(() => {
        let userDetail = localStorage.getItem(PROFILE_KEY);
        if (userDetail) {
            setUserData(JSON.parse(userDetail));
        }
    }, []);
    useEffect(() => {
        const token = localStorage.getItem('auth_token') || "";
        if (!!token) {
            profile((response, err) => {
                if (response) {
                    // if (response?.user?.is_approved!="accepted") {
                    //     Router.push('/signup/verify');
                    // }

                    dispatch(setUser({ ...response?.user, token: response?.token }));

                } else {
                    Router.replace('/login');
                }
            });
        } else {
            Router.replace('/login');
        }
    }, []);

    useEffect(() => {
        if (router.query.user && pathName.match('/customers')) {
            setShowMenu(true);
        }
    }, [router, pathName]);
    return (
        <div className=" position-fixed w-100 bg-white z-3" >
            <div class="d-flex flex-row gap-3 align-items-center">
                <i className="bi bi-list fs-3 text-primary" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasScrolling" aria-controls="offcanvasScrolling"></i>
                <div className=" fs-30 fw-semibold text-primary pb-1" type="button" data-bs-toggle="offcanvas" data-bs-target="#offcanvasScrolling" aria-controls="offcanvasScrolling">{user?.name}</div>
            </div>


            <div class="offcanvas  offcanvas-start logistics-sidebar" data-bs-scroll="false" data-bs-backdrop="true" tabindex="-1" id="offcanvasScrolling" aria-labelledby="offcanvasScrollingLabel">
                {/* <div class="offcanvas-header pb-0 w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                    <div class="offcanvas-title cursor-pointer d-flex flex-row gap-3  align-items-center" id="offcanvasScrollingLabel" > <i className="bi bi-list fs-3"></i> <p className="mb-0">{user?.name}</p></div>
                </div> */}
                <div class="offcanvas-body overflow-y-auto">
                    <ul className="nav nav-pills w-100 mx-auto mt-3 flex-column mb-sm-auto mb-0 align-items-start list-unstyled" id="menu">
                        {userData?.role == ROLE.LOGISTICS && <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/menu')
                                    router.push('/menu');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/menu') && "active"}`} >
                                <div><i className="fs-4 bi bi-house me-2"></i></div>
                                <div className="ms-1  my-auto d-sm-inline">Menu</div>
                            </span>
                        </li>}
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/customers?user=all')
                                    router.push('/customers?user=all');
                                setShowMenu(!showMenu)
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/customers') && "active"}`}>
                                <div> <i className="fs-4 bi bi-people me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Customers</div>
                            </span>
                            {showMenu && <ul className="my-3 ms-3 list-unstyled">
                                <li className="mb-2" data-bs-dismiss="offcanvas" aria-label="Close">
                                    <span onClick={() => {
                                        if (router.asPath != '/customers?user=all')
                                            router.push('/customers?user=all');
                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/customers') && (router.query.user === "all") && "active"}`}>
                                        All
                                    </span>
                                </li>
                                {userData?.role === ROLE.SUPERADMIN && <li data-bs-dismiss="offcanvas" aria-label="Close">
                                    <span onClick={() => {
                                        if (router.asPath != '/customers?user=pending')
                                            router.push('/customers?user=pending');
                                    }} className={`nav-link align-middle px-2 fs-14 cursor-pointer d-flex flex-row ${!!pathName.match('/customers') && (router.query.user === "pending") && "active"}`}>
                                        Request
                                    </span>
                                </li>}
                            </ul>}
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={
                                () => {
                                    if (router.asPath != '/transaction')
                                        router.push('/transaction');
                                }
                            } className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/transaction') && "active"}`}>
                                <div> <i className="fs-4 bi bi-arrow-left-right me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Transaction</div></span>

                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/branch')
                                    router.push('/branch');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/branch') && "active"}`}>
                                <div> <i className="fs-4 bi bi-house-door me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Branch</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/report')
                                    router.push('/report');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/report') && "active"}`}>
                                <div> <i className="fs-4 bi bi-bar-chart-fill me-2"></i></div>
                                <div className="ms-1 my-auto d-sm-inline">Report</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/category')
                                    router.push('/product');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/product') && "active"}`}>
                                <div> <i className="fs-4 bi bi-plus-square me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Product</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/price')
                                    router.push('/price');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/price') && "active"}`}>
                                <div className="me-2" style={{ width: '24px', height: '24px' }}> <img className="fs-4" src="/assets/images/RM.png" /></div>
                                <div className="ms-1 my-auto  d-sm-inline">Pricing</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/notification')
                                    router.push('/notification');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/notification') && "active"}`}>
                                <div> <i className="fs-4 bi bi-bell me-2"></i></div>
                                <div className="ms-1 my-auto d-sm-inline">Notification</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => {
                                if (router.asPath != '/settings')
                                    router.push('/settings');
                            }} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/settings') && "active"}`}>
                                <div> <i className="fs-4 bi bi-gear me-2"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Settings</div></span>
                        </li>
                        <li className="nav-item w-100" data-bs-dismiss="offcanvas" aria-label="Close">
                            <span onClick={() => LogoutAction()} className={`cursor-pointer nav-link align-middle px-2 fs-14 d-flex flex-row ${!!pathName.match('/settings') && "active"}`}>
                                <div><i class="fs-4 me-2 bi bi-box-arrow-right"></i></div>
                                <div className="ms-1 my-auto  d-sm-inline">Sign Out</div></span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

    )
};
export default LogisticsSidebar;