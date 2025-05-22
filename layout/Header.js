import { LogoutAction } from "@/components/actions";
import { PROFILE_KEY } from "@/components/constants/AuthConstant";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import canAccess from '@/components/store/can';

function HeaderPage({
    setShow,
    userData
}) {
    const dispatch = useDispatch();
    const token = localStorage.getItem('auth_token');
    const user = useSelector(state => state.data.user);
    const [usersData, setUsersData] = useState(userData || user);
    const [count, setCount] = useState(1);

    const canEdit = canAccess('access', 'editUser'); // 'editUser' is the permission key
    console.log('canAccess**************', canEdit);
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

    return (
        <nav className="navbar text-lightgray bg-white sticky-top p-1">
            <div className="container-fluid d-flex justify-content-between">
                <a className="nav-link text-lightgray cursor-pointer d-sm-none" onClick={() => setShow(true)}>
                    <i className="bi bi-list fs-3"></i>
                </a>
                <div className="ms-auto d-flex flex-row gap-3 " id="navbarNav">



                    <ul className="navbar-nav d-flex flex-row align-items-end ms-auto gap-3">

                        <li className="nav-item">
                            <a className="nav-link text-lightgray cursor-pointer" href="#">
                                <div className="notyIconStyle">
                                    {count > 0 ? <div className="notyNumStyle">{count}</div> : null}
                                    <i className="bi bi-bell fs-3"></i>
                                </div>
                            </a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link text-lightgray cursor-pointer" href="#"><i className="bi bi-envelope fs-3"></i></a>
                        </li>

                    </ul>
                    {usersData ? <div className="nav-item dropdown my-auto">
                        <a data-mdb-dropdown-init className="nav-link dropdown-toggle text-lightgray" href="#" id="navbarDropdown" role="button"
                            type="button" data-bs-toggle="dropdown" aria-expanded="false"> <i className="fas fa-usersData mx-1"></i> <img src="https://www.w3schools.com/howto/img_avatar.png" alt="img" style={{ width: '40px' }} className="rounded-pill" />
                            <span className="fw-bold"> {usersData.name}</span>
                        </a>
                        <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                            <li>
                                <a className="dropdown-item" href="#">My account</a>
                            </li>

                            <li>
                                <a className="dropdown-item" href="/login" onClick={() => LogoutAction(dispatch)}>Log out</a>
                            </li>
                        </ul>
                    </div> : <div className="m-auto">
                        <button className=" btn btn-primary px-3"> login</button>
                    </div>}

                </div>
            </div>
        </nav>
    )
};
export default HeaderPage;