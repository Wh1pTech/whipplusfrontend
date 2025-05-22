import React, { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

const EwalletModal = ({ show, onclose, selectedEwallet, onSelectEwallet }) => {
    const [walletType, setWalletType] = useState("");
    const [otherWallet, setOtherWallet] = useState("");
    const [loading, setLoading] = useState(false);
    let options = [
        { value: 'Grab Pay', label: 'Grab Pay' },
        { value: 'Touchngo', label: 'Touchngo' },
        { value: 'Boost', label: 'Boost' },
        { value: 'Shopee Pay', label: 'Shopee Pay' },
        { value: 'Others', label: 'Others' },
    ]

    const handleWalletTypeChange = (e) => {
        setWalletType(e.target.value);
    };

    const handleOtherWalletChange = (e) => {
        setLoading(true);
        setOtherWallet(e.target.value);
        setLoading(false);
    };


    const handleConfirm = () => {
        setLoading(true);
        const selectedWallet = walletType === 'Others' ? otherWallet : walletType;
        onSelectEwallet(selectedWallet);
        onclose();
        setLoading(false);
    };

    useEffect(() => {
        if (selectedEwallet) {
            const selectedOption = options.find(option => option.value === selectedEwallet);
            if (selectedOption) {
                setWalletType(selectedOption.value);
            } else {
                setWalletType("Others");
                setOtherWallet(selectedEwallet);
            }
        }
    }, [selectedEwallet]);

    return (
        <Modal
            show={show}
            onHide={() => onclose()}
            backdrop="static"
            size="lg"
            centered

        >
            <Modal.Header className="border-0" closeButton>
        </Modal.Header>
            <div className="container-fluid px-5 h-100 d-flex justify-content-start align-items-center flex-column">
                <div className="container-sm d-flex flex-wrap justify-content-between">
                    <div className="p-3 text-center w-100">
                        <div className="modal-body mb-3 px-5">
                            <p className="fs-2">Select E-Wallet</p>

                            <div className="d-flex flex-column gap-3 align-items-center">
                                <div className="form-floating- w-100" >
                                    <select
                                        className="form-select p-2"
                                        id="wallet_type"
                                        value={walletType}
                                        onChange={handleWalletTypeChange}
                                    >
                                        <option value="" >Select wallet type</option>
                                        {options.map((option) => (
                                            <option value={option.value} selected={walletType === option.value}>{option.label}</option>
                                        ))}
                                    </select>
                                    {/* <label htmlFor="wallet_type">Wallet Type</label> */}
                                </div>

                                {walletType === 'Others' && (
                                    <div className="form-group text-start mt-3 w-100" >
                                        <label htmlFor="other_wallet" className="form-label text-start">Specify Wallet Type</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="other_wallet"
                                            placeholder="Specify wallet type"
                                            value={otherWallet}
                                            onChange={handleOtherWalletChange}
                                            disabled={loading}
                                        />

                                    </div>
                                )}

                                <div className="d-flex flex-row flex-wrap gap-2 justify-content-center mb-3">
                                    <button
                                        type="button"
                                        disabled={loading}
                                        className="btn btn-primary px-5 py-3"
                                        onClick={handleConfirm}
                                    >
                                        {loading ? "Loading..." : "Confirm"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default EwalletModal; 