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


    // Dummy branch data - will be replaced with API data later
    const branches = [
        { id: 1, name: "Main Branch" },
        { id: 2, name: "Downtown Branch" },
        { id: 3, name: "Westside Branch" },
        { id: 4, name: "Eastside Branch" },
        { id: 5, name: "North Branch" }
    ];
    useEffect(() => {
        let payload = {
            user_id: user.id,
            is_active: true,
            invite_accepted: true,
            per_page: 1000,
        }
        ViewAccessibleBranchAction(payload, (response, err) => {
            if (response) {
                setBranchList(response.data);
            } else {
                console.log(err);
            }
        });
    }, [user]);
    const handleLoginAs = (branchId) => {
        setLoading(true);
        // API integration will be added here later
        toast.success("Redirecting to the selected branch...");
        onClose();
        setTimeout(() => {
            setLoading(false);
        }, 1000);
    };

    return (
        <div className="modal fade" id="loginAsModal" tabIndex="-1" aria-labelledby="loginAsModalLabel" >
            <div className="modal-dialog modal-md modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-body p-4">
                        <div className="d-flex flex-column align-items-center gap-3">
                            <h5 className="text-center mb-0">Login as Branch</h5>
                            <div className="w-100">
                                <div className="p-5 list-group">
                                    {branches.map((branch) => (
                                        <div className="d-flex flex-row list-group-item justify-content-between align-items-center " key={branch.id}>
                                            <span>{branch.name}</span>
                                            <button
                                                key={branch.id}
                                                className="btn text-success border-0 p-2 py-0"
                                                onClick={() => handleLoginAs(branch.id)}
                                                disabled={loading}
                                            >
                                                <i className="fs-4 bi bi-key me-2"></i>
                                            </button>
                                        </div>

                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginAsModal; 