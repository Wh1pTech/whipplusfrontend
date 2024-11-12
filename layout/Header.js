import React from "react";

function HeaderPage() {
    return (
        <nav class="navbar navbar-expand-lg text-lightgray ">
            <div class="container-fluid">
                <button class="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse " id="navbarNav">
                    <ul class="navbar-nav ms-auto">
                        <li className="nav-item me-3 me-lg-0">
                            <a className="nav-link text-lightgray" href="#"><i class=" bi bi-bell-fill"></i></a>
                        </li>
                        <li className="nav-item me-3 me-lg-0">
                            <a className="nav-link text-lightgray" href="#"><i class="bi bi-envelope"></i></a>
                        </li>
                        <li className="nav-item dropdown">
                            <a data-mdb-dropdown-init className="nav-link dropdown-toggle text-lightgray" href="#" id="navbarDropdown" role="button"
                                type="button" data-bs-toggle="dropdown" aria-expanded="false"> <i className="fas fa-user mx-1"></i> <img src="logo.png" alt="img" style={{ width: '40px' }} className="rounded-pill" />  Patricia Peter </a>
                            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                                <li>
                                    <a className="dropdown-item" href="#">My account</a>
                                </li>

                                <li>
                                    <a className="dropdown-item" href="#">Log out</a>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    )
};
export default HeaderPage;