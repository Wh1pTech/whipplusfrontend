import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { CheckCircle, XCircle } from "react-bootstrap-icons";

const BranchRequest = () => {
    const router = useRouter();
    const [show, setShow] = useState(false);
    const [message, setMessage] = useState("");
    const [type, setType] = useState("");
    const [subMessage, setSubMessage] = useState("");

    useEffect(() => {
        const { invite } = router.query;
        if (invite === "true") {
            setMessage("Welcome to the Branch!");
            setSubMessage("Your invitation has been accepted successfully. You now have access to this branch.");
            setType("success");
            setShow(true);
        } else if (invite === "false") {
            setMessage("Invitation Declined");
            setSubMessage("You have declined the branch invitation. If you change your mind, please contact the administrator.");
            setType("error");
            setShow(true);
        }
    }, [router.query]);

    const handleClose = () => {
        setShow(false);
        router.push('/');
    };

    return (
        <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center p-4">
            {/* Bootstrap Modal */}
            <div className={`modal fade ${show ? 'show' : ''}`}
                style={{ display: show ? 'block' : 'none' }}
                tabIndex="-1"
                aria-labelledby="branchModalLabel"
                aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-body text-center p-5">
                            <div className="d-flex justify-content-center mb-4">
                                {type === "success" ? (
                                    <CheckCircle size={50} className="text-success" />
                                ) : (
                                    <XCircle size={50} className="text-danger" />
                                )}
                            </div>

                            <h3 className={`modal-title mb-3 ${type === "success" ? "text-success" : "text-danger"}`}>
                                {message}
                            </h3>

                            <p className="text-muted mb-4">
                                {subMessage}
                            </p>

                            <button
                                type="button"
                                className={`btn btn-lg w-100 ${type === "success"
                                    ? "btn-success"
                                    : "btn-danger"
                                    }`}
                                onClick={handleClose}
                            >
                                {type === "success" ? "Continue to Dashboard" : "Return to Home"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Backdrop */}
            {show && (
                <div
                    className="modal-backdrop fade show"
                    style={{ display: 'block' }}
                ></div>
            )}
        </div>
    );
};

export default BranchRequest;