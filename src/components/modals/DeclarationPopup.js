import React from 'react';

const DeclarationPopup = ({ isOpen, onClose, onAgree }) => {
    if (!isOpen) return null;

    return (
        <>
            {/* Separate backdrop div */}
            <div
                className="modal-backdrop fade show"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: 1040
                }}
            ></div>
            
            {/* Modal container */}
            <div 
                className="modal fade show"
                style={{
                    display: 'block',
                    zIndex: 9999999
                }}
                tabIndex="-1"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}
            >
                <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-header bg-danger text-white">
                            <h5 className="modal-title fw-bold">RESTRICTED LIST DANGEROUS GOODS</h5>
                        </div>
                        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                            <div className="text-center mb-3">
                                <small className="text-muted">KE.IA(08)769/06-1 (53) - LAMPIRAN 1</small>
                            </div>
                            
                            <h6 className="fw-bold mb-3">
                                SENARAI BARANGAN YANG TIDAK DIBENARKAN UNTUK DIANGKUT KE KUK MENGGUNAKAN LAMPIRAN A ATAS SEBAB PENOLAKAN OLEH CTO
                            </h6>
                            
                            <p className="mb-3">
                                <strong>Secara asasnya barang yang tidak dibenarkan adalah barangan e-Dagang yang bernilai rendah serta tidak boleh dibuat identifikasi terhadap dagangan tersebut. Barangan tersebut adalah termasuk:</strong>
                            </p>
                            
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="list-group">
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">1</span>
                                            <strong>Barangan Cecair (Liquid)</strong><br/>
                                            <small>Bahan kimia, Produk kecantikan</small>
                                        </div>
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">2</span>
                                            <strong>Aerosol</strong><br/>
                                            <small>Deodoran, Semburan</small>
                                        </div>
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">3</span>
                                            <strong>Bateri</strong><br/>
                                            <small>Lithium-ion, Bateri ganti, Powerbank</small>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="list-group">
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">4</span>
                                            <strong>Bungkusan Opaque</strong><br/>
                                            <small>Kandungan tidak dikenalpasti, Pasir, Kristal</small>
                                        </div>
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">5</span>
                                            <strong>Makanan Pemanas Sendiri</strong><br/>
                                            <small>Bahan kimia pepejal, Pad pemanas</small>
                                        </div>
                                        <div className="list-group-item">
                                            <span className="badge bg-primary me-2">6</span>
                                            <strong>Alkohol</strong><br/>
                                            <small>Minyak wangi, Minuman keras, Sanitizer</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="alert alert-warning mt-3">
                                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                <strong>Important:</strong> By agreeing to this declaration, you confirm that your shipment does not contain any of the restricted items listed above.
                            </div>
                        </div>
                        <div className="modal-footer">
                            <div className="text-muted small me-auto">
                                PRIVATE AND CONFIDENTIAL
                            </div>
                            <button 
                                type="button" 
                                className="btn btn-primary" 
                                onClick={onAgree}
                            >
                                I Agree
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default DeclarationPopup;
