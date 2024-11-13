
import React, { useState } from "react";
import Router, { useRouter } from "next/router";
import PhoneInput from "react-phone-input-2";


function Setting() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('billing');

    return (
        <div className="container p-3">
            <ul class="nav nav-pills  nav-fill">
                <li class="nav-item" onClick={() => setActiveTab("billing")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75 cursor-pointer ${activeTab === "billing" && "active"}`}>Billing</div>
                </li>
                <li class="nav-item" onClick={() => setActiveTab("security")}>
                    <div class={`setting-pills nav-link  p-4 mx-auto w-75  cursor-pointer ${activeTab === "security" && "active"}`}>Security</div>
                </li>
                <li class="nav-item" onClick={() => setActiveTab("user")}>
                    <div class={`setting-pills nav-link  p-4  mx-auto w-75 cursor-pointer ${activeTab === "user" && "active"}`} >User</div>
                </li>
            </ul>

            <div className="container p-5">
                <form>
                    <div className="d-flex flex-row align-items-center">
                        <div>
                            <h3 className="fs-18">Business information </h3>
                            <p className="fs-14 text-lightgray mb-0">Update business details here.</p>
                        </div>
                        <div className="ms-auto">
                            <button className="btn btn- border bg-white p-2 px-3 fs-14 fw-semibold"><i class="bi bi-pencil me-2"></i>Edit</button>
                        </div>
                    </div>
                    <hr className="py-2" />
                    <div class="mb-3 row">
                        <label for="business_name" class="col-sm-4 col-form-label  fs-14">Business Name</label>
                        <div class="col-sm-8">
                            <input type="text" name="business_name" class="form-control p-2" id="business_name" placeholder="ABC Enterprise" />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="business_registration_number" class="col-sm-4 col-form-label fs-14">Business Registration Number</label>
                        <div class="col-sm-8">
                            <input type="text" name="business_registration_number" class="form-control p-2" id="business_registration_number" placeholder="Insert business registration number" />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="business_type" class="col-sm-4 col-form-label fs-14">Business Type</label>
                        <div class="col-sm-8">
                            <input type="text" name="business_type" class="form-control p-2" id="business_type" placeholder="Business type" />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="business_address" class="col-sm-4 col-form-label fs-14">Business Address</label>
                        <div class="col-sm-8">
                            <textarea type="text" name="business_address" class="form-control p-2" id="business_address" placeholder="Business address" />
                        </div>
                    </div>
                    <hr className="text-lightgray" />
                    <div class="mb-3 row">
                        <label for="email" class="col-sm-4 col-form-label fs-14">Email</label>
                        <div class="col-sm-8">
                            <input type="email" name="email" class="form-control p-2" id="email" placeholder="abc@email.com" />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="contact_number" class="col-sm-4 col-form-label fs-14">Contact Number</label>
                        <div class="col-sm-8">
                            <PhoneInput
                                containerClass="custom-phone-input"
                                inputClass="form-control w-100"
                                country={'us'}
                                name="contact_number"
                                id="contact_number"
                                placeholder="Contact Number"
                                value={""}
                            // onChange={phone => this.setState({ phone })}
                            />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="mobile_number" class="col-sm-4 col-form-label fs-14">Mobile Number</label>
                        <div class="col-sm-8">
                            <PhoneInput
                                containerClass="custom-phone-input"
                                inputClass="form-control w-100"
                                country={'us'}
                                name="mobile_number"
                                id="mobile_number"
                                placeholder="Mobile Number"
                                value={""}
                            // onChange={phone => this.setState({ phone })}
                            />
                        </div>
                    </div>
                    <div class="mb-3 row">
                        <label for="contact_number" class="col-sm-4 col-form-label fs-14">Contact Number</label>
                        <div class="col-sm-8">
                            <PhoneInput
                                containerClass="custom-phone-input"
                                inputClass="form-control w-100"
                                country={'us'}
                                name="contact_number"
                                id="contact_number"
                                placeholder="Contact Number"
                                value={""}
                            // onChange={phone => this.setState({ phone })}
                            />
                        </div>
                    </div>
                </form>
            </div>
        </div>

    )


}
export default Setting;  