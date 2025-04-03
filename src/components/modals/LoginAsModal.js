import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { ViewAccessibleBranchAction } from "../actions";
import { useSelector } from "react-redux";

const LoginAsModal = ({ show, onClose }) => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [branchList, setBranchList] = useState([]);
    const user = useSelector(state => state.data.user);
    const notAccessibleMenu = localStorage.getItem('active_user_id');


    // Dummy branch data - will be replaced with API data later
    useEffect(() => {
        let payload = {
            user_id: user?.id,
            is_active: true,
            invite_accepted: true,
            per_page: 1000,
        }
        setLoading(true);
        ViewAccessibleBranchAction(payload, (response, err) => {
            if (response) {
                setBranchList(response.data.data);
                setLoading(false);
            } else {
                console.log(err);
                setLoading(false);
            }
        });
    }, [user]);
    const handleLoginAs = (branchId) => {
        if (branchId) {
            localStorage.setItem("active_user_id", branchId);
            setLoading(true);
            // API integration will be added here later
            toast.success("Redirecting to the selected branch...");
            window.location.href = "/logistics/menu";
            onClose();
            setTimeout(() => {
                setLoading(false);
            }, 1000);
        }
        else {
            localStorage.removeItem("active_user_id");
            setLoading(true);
            // API integration will be added here later
            toast.success("Redirecting to the main branch...");
            window.location.href = "/logistics/menu";
            onClose();
            setTimeout(() => {
                setLoading(false);
            }, 1000);
        }
    };

    return (
        <div className="modal fade" id="loginAsModal" tabIndex="-1" aria-labelledby="loginAsModalLabel" >
            <div className="modal-dialog modal-md modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-body p-4">
                        <div className="d-flex flex-column align-items-center gap-3">
                            <h5 className="text-center mb-0">Switch Branch</h5>
                            <div className="w-100">
                                {loading ? <div className="d-flex justify-content-center align-items-center">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div> : <div className="px-5 py-3 list-group">
                                    {notAccessibleMenu && <div className="d-flex flex-row list-group-item justify-content-between align-items-center cursor-pointer"
                                        onClick={() => handleLoginAs()}
                                    >
                                        <span>Main Branch</span>
                                        <button
                                            className="btn text-success border-0 p-2 py-0"
                                            onClick={() => handleLoginAs()}
                                            disabled={loading}
                                        >
                                            <i className="fs-4 bi bi-key me-2"></i>
                                        </button>
                                    </div>}
                                    {branchList.map((item) => (
                                        <div className="d-flex flex-row list-group-item justify-content-between align-items-center cursor-pointer" key={item.id}
                                            onClick={() => handleLoginAs(item.branch_id)}
                                        >
                                            <span>{item.branch.business_name}</span>
                                            <button
                                                key={item.id}
                                                className="btn text-success border-0 p-2 py-0"
                                                onClick={() => handleLoginAs(item.branch_id)}
                                                disabled={loading}
                                            >
                                                <i className="fs-4 bi bi-key me-2"></i>
                                            </button>
                                        </div>

                                    ))}
                                </div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginAsModal; 