
import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { CreateAdminUserAction, getAllPermissions, UpdateAdminUserAction, ViewRolesAction, ViewUserDetailAction } from "@/components/actions";
import Select from "react-select";
import PhoneInput from "react-phone-input-2";
import Router, { useRouter } from "next/router";
import parsePhoneNumber from 'libphonenumber-js'
import { AdminPermission, BranchPermission, FinancePermission, SupervisorPermission, userRole } from "@/components/constants/AppConstant";
import { useSelector } from "react-redux";
import can from "@/components/store/can";

const countryInitials = {
    us: 'US',
    in: 'IN',
};

const schema = yup.object().shape({
    name: yup.string().required('Name is a required field'),
    user_name: yup.string().required('Username is a required field'),
    email: yup.string().email().required("Email is required"),
    // role: yup.string().required(' Role is a required field'),
    mobile_number: yup.string().required(' Mobile Number is a required field'),
    password: yup.string().required('password is a required field'),
    user_role: yup.string().required('Select User Role'),
    plugin_active: yup.boolean(),
    confirm_password: yup.string()
        .oneOf([yup.ref('password'), null], 'Passwords must match').required('Confirm password is a required field'),
});

const customStyles = {
    control: (styles) => ({
        ...styles,
        minHeight: '42px',  // You can modify the height here

    }),
};
function CreateUser({ setShowEdit, showEdit, updateTable }) {
    const phoneInputRef = useRef(null);
    const router = useRouter();
    const pathName = router.asPath;
    const token = localStorage.getItem('auth_token');
    const user = useSelector(state => state.data.user);
    const [rolesData, setRolesData] = useState([]);
    const [showPassword, setShowPassword] = useState({
        password: false,
        confirm_password: false
    });
    const [countryCode, setCountryCode] = useState({
        mobile_number: 'us'
    });
    const [initials, setInitials] = useState({
        mobile_number: 'US'
    }
    );
    const [loading, setLoading] = useState(false);
    const [allPermissions, setAllPermissions] = useState([]);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    
    // Attendance permissions to hide when partner_type is 2 or user is not admin
    const attendancePermissions = ['access attendance', 'switch attendance on off', 'view branch attendance'];
    
    // Check if current user is admin (has both switch attendance and view branch attendance permissions)
    const isAdminUser = can('access', 'switch attendance on off') && can('access', 'view branch attendance');
    
    // Filter permissions: only show attendance permissions to admin users, and hide if partner_type is 2
    const filteredPermissions = allPermissions.filter(perm => {
        // If it's an attendance permission
        if (attendancePermissions.includes(perm.name)) {
            // Only show partner_type is not 2
            return user?.branch?.partner_type != 2;
        }
        // Show all other permissions
        return true;
    });

    async function loadData(data) {
        setLoading(true);
        getAllPermissions(data, (response, err) => {

            if (response) {
                console.log(response.data);
                // Handle paginated response - permissions array is in response.data.data
                // If response.data is an array, use it directly, otherwise use response.data.data
                const permissions = Array.isArray(response.data) 
                    ? response.data 
                    : (response.data?.data || response.data || []);
                setAllPermissions(permissions);
                setLoading(false);
            } else {
                console.log(err);
            }
        })
    }


    const rolePermissions = {
        ADMIN: AdminPermission,
        FINANCE: FinancePermission,
        SUPERVISOR: SupervisorPermission,
        BRANCH: BranchPermission
    };
    const customStyles = {
        control: (styles) => ({
            ...styles,
            minHeight: '42px',
            borderColor: '#e5e5e5'

        }),
    };

    useEffect(() => {
        if (selectedPermissions) {
          // Only filter out attendance permissions if partner_type is 2 (non-admin users can save attendance permissions)
          let filtered = selectedPermissions;
          if (user?.branch?.partner_type == 2) {
            filtered = selectedPermissions.filter(perm => !attendancePermissions.includes(perm));
          }
          formik.setFieldValue("permissions", filtered);
        }
      }, [selectedPermissions, user?.branch?.partner_type]);

    useEffect(() => {
        if (token) {
            loadData({ page: 1, per_page: 100 });
        }
    }, [token]);

    const formatString = (str) =>
        str
            .replace(/([a-z])([A-Z])/g, '$1 $2')  // CamelCase -> space
            .replace(/-/g, ' ')                   // Hyphen -> space
            .replace(/^./, (match) => match.toUpperCase());

    const handleCheckboxChange = (permissionId) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(name => name !== permissionId)
                : [...prev, permissionId]
        );
    };

    const toTitleCase = (str) =>
        str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

    const handleRoleChange = (e) => {
        // const role = e.target.value;
        console.log(e);
        if (e.value) {            
            formik.setFieldValue('user_role', e.value);
            const permissions = rolePermissions[e.value];
            console.log(permissions);
            if (permissions) {
                setSelectedPermissions(permissions);
            }
        }
    };
    // useEffect(() => {
    //     if (token) {
    //         ViewRolesAction((response, err) => {
    //             if (response) {
    //                 const role = response.data.map((item) => {
    //                     return {
    //                         value: item.name,
    //                         label: formatString(item.name)
    //                     }
    //                 })
    //                 setRolesData(role);

    //             } else {
    //                 console.log(err);
    //             }
    //         });
    //     }
    // }, [token]);

    const formik = useFormik({
        initialValues: {
            name: "",
            user_name: "",
            email: "",
            role: "",
            mobile_number: "",
            password: "",
            confirm_password: "",
            user_role: "",
            permissions: [], // default to array
            plugin_active: false,
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = { ...values };
            // Filter out attendance permissions if partner_type is 2 or user is not admin
            const isAdminUser = can('access', 'switch attendance on off') && can('access', 'view branch attendance');
            if (user?.branch?.partner_type == 2) {
                payload.permissions = (payload.permissions || []).filter(
                    perm => !attendancePermissions.includes(perm)
                );
                // Remove device_id and number_of_pc for non-admin users
                delete payload.device_id;
                delete payload.number_of_pc;
            }
            actions.setSubmitting(true);
            CreateAdminUserAction(payload, (response, err) => {
                if (response) {
                    actions.setSubmitting(false);
                    updateTable();
                    setShowEdit(!showEdit);
                } else {
                    actions.setSubmitting(false);
                    console.log(err);
                }
            });

        }
    });
    const handleOnChange = (value, country, field) => {
        formik.setFieldValue(field, value)
        setInitials((prevState) => ({
            ...prevState,
            [field]: countryInitials[country.countryCode] || country.countryCode.toUpperCase(),
        }));
        setCountryCode((prevState) => ({
            ...prevState,
            [field]: country.countryCode || country.countryCode.toUpperCase(),
        }));
    };

    const togglePasswordVisibility = (field) => {
        setShowPassword((prevState) => ({
            ...prevState,
            [field]: !prevState[field],
        }));
    };

    const handleSpanClick = () => {
        const dropdownButton = phoneInputRef.current?.querySelector('.selected-flag');
        if (dropdownButton) {
            dropdownButton.click();
        }
    };

    const redirectUrl = (tab) => {
        if (pathName.match('/logistics')) {
            Router.push(`/logistics/settings?tab=${tab}`)
        } else {
            Router.push(`/settings?tab=${tab}`)

        }
    };

    return (
        <div className="container">
            <button className="mb-3 btn btn-primary fw-semibold" onClick={() => setShowEdit(!showEdit)}><i className="bi bi-chevron-left"></i>Back</button>
            <div>
                <h3 className="fs-18">User</h3>
            </div>
            <form onSubmit={formik.handleSubmit}>
                <div className="d-flex flex-row gap-0 flex-wrap column-gap-3  ">
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="name" className="col-form-label fs-14">Name</label>
                        <div className="">
                            <input type='text' name="name" value={formik.values.name} className={`form-control p-2 ${formik.errors.name && formik.touched.name && "error"}`} id="name" placeholder="Enter name" onChange={formik.handleChange} />
                            {formik.errors.name && formik.touched.name && (
                                <p className="text-end text-danger">{formik.errors.name}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="user_name" className="col-form-label fs-14">Username</label>
                        <div className="">
                            <input
                                type='text'
                                name="user_name"
                                value={formik.values.user_name}
                                className={`form-control p-2 ${formik.errors.user_name && formik.touched.user_name && "error"}`}
                                id="user_name"
                                placeholder="Enter username"
                                onChange={formik.handleChange}
                            />
                            {formik.errors.user_name && formik.touched.user_name && (
                                <p className="text-end text-danger">{formik.errors.user_name}</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="d-flex flex-row gap-0 flex-wrap column-gap-3  ">
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="mobile_number" className=" col-form-label fs-14">Mobile Number</label>
                        <div className="" ref={phoneInputRef}>
                            <PhoneInput
                                country={countryCode['mobile_number']}
                                containerclassName="custom-phone-input"
                                enableAreaCodes={true}
                                name="mobile_number"
                                id="contact_number"
                                placeholder="Mobile Number"
                                disableCountryCode={false}
                                countryCodeEditable={false}
                                value={formik.values.mobile_number}
                                onChange={(value, country) => handleOnChange(value, country, "mobile_number")}
                                inputClass={` custom-phone-input form-control w-100 ${formik.errors.mobile_number && formik.touched.mobile_number && "error"}`}
                                dropdownclassName=" border border-end-0"
                            >
                            </PhoneInput>
                            <span className="selected-flag  country cursor-pointer" onClick={() => handleSpanClick('whatsapp')}>{parsePhoneNumber("+" + formik.values?.mobile_number)?.country || initials['mobile_number']} <i className="bi bi-chevron-down "></i></span>

                            {formik.errors.mobile_number && formik.touched.mobile_number && (
                                <p className=" text-danger fs-6">{formik.errors.mobile_number}</p>
                            )}
                        </div>
                    </div>
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <div className="form-group text-start">
                            <label className=" col-form-label fs-14" htmlFor="email">Customer’s email</label>
                            <div className="input-group mb-3">
                                <span className={`input-group-text bg-white ${formik.errors.email && formik.touched.email && "error"}`} htmlFor="email" id="email">
                                    <svg width="22px" height="22px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#667085"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7" stroke="#667085" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <rect x="3" y="5" width="18" height="14" rx="2" stroke="#667085" strokeWidth="2" strokeLinecap="round"></rect> </g></svg>
                                </span>
                                <input type="email"
                                    name="email"
                                    id="email"
                                    placeholder="asrar@email.com"
                                    className={`form-control email border-left-none ${formik.errors.email && formik.touched.email && "error"}`}
                                    value={formik.values.email}
                                    onChange={formik.handleChange} />
                            </div>

                            {formik.errors.email && formik.touched.email && (
                                <p className="text-danger">{formik.errors.email}</p>
                            )}
                        </div>
                    </div>
                    {/* <div className="mb-1 flex-fill">
                        <label htmlFor="role" className="col-form-label fs-14">Roles</label>
                        <Select
                            type="text"
                            name="role"

                            classNames={`form-control user-form p-2 ${formik.errors.role && formik.touched.role && "error"}`}
                            id="role"
                            placeholder="Roles"
                            defaultValue={rolesData?.filter((item => item.value === formik.values.role))}
                            value={rolesData?.filter((item => item.value === formik.values.role))}
                            onChange={(e) => formik.setFieldValue('role', e.value)}
                            styles={customStyles}
                            options={rolesData}
                        />
                        {formik.errors.role && formik.touched.role && (
                            <p className=" text-danger">{formik.errors.role}</p>
                        )}
                    </div> */}
                </div>
                <div className="d-flex flex-row gap-0 flex-wrap column-gap-3  ">
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="password" className=" col-form-label  fs-14"> Password</label>
                        <div className=" col-12 password-section">
                            <input type={showPassword.password ? 'text' : 'password'} name="password" className={`form-control p-2 ${formik.errors.password && formik.touched.password && "error"}`} id="password" placeholder="Enter  password" onChange={formik.handleChange} />
                            <span
                                className={`bi ${showPassword.password ? 'bi-eye-slash' : 'bi-eye'}`}
                                onClick={() => togglePasswordVisibility('password')}
                            ></span>
                        </div>
                        {formik.errors.password && formik.touched.password && (
                            <p className="text-start text-danger">{formik.errors.password}</p>
                        )}
                    </div>
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="confirm_password" className=" col-form-label  fs-14">Confirm  Password</label>
                        <div className="col-12 password-section">
                            <input type={showPassword.confirm_password ? 'text' : 'password'} name="confirm_password" className={`form-control p-2 ${formik.errors.confirm_password && formik.touched.confirm_password && "error"}`} id="confirm_password" placeholder="Re-type  password" onChange={formik.handleChange} />
                            <span
                                className={`bi ${showPassword.confirm_password ? 'bi-eye-slash' : 'bi-eye'}`}
                                onClick={() => togglePasswordVisibility('confirm_password')}
                            ></span>
                        </div>
                        {formik.errors.confirm_password && formik.touched.confirm_password && (
                            <p className="text-start text-danger">{formik.errors.confirm_password}</p>
                        )}
                    </div>
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <label htmlFor="user_role" className='col-4  d-flex justify-content-start align-items-center'>User Role</label>
                        <div className='col-12 px-1'>
                            <Select
                                type="text"
                                styles={customStyles}
                                name="user_role"
                                className={`p-2  ${formik.errors.user_role && formik.touched.user_role && "error"}`}
                                id="user_role"
                                placeholder="select user role"
                                value={
                                    userRole.find(option => option?.value == formik.values?.user_role)
                                }
                                onChange={(e) => {
                                    handleRoleChange(e);

                                }}
                                options={userRole}
                            />
                            {formik.errors.user_role && formik.touched.user_role && (
                                <span className=" text-danger">{formik.errors.user_role}</span>
                            )}
                        </div>
                    </div>
                    <div className="mb-1 col-md-5 col-12 flex-fill">
                        <div className="mb-3 row">
                        <label htmlFor="plugin_active" className="col-form-label fs-14">Plugin Active</label>
                            <div className="form-check form-switch d-flex align-items-center m-2">
                                <input onClick={(e) => formik.setFieldValue('plugin_active', e.target.checked)} class="form-check-input" checked={formik.values.plugin_active} type="checkbox" role="switch" id="plugin_active" />
                            </div>
                            {formik.errors.plugin_active && formik.touched.plugin_active && (
                                <span className=" text-danger">{formik.errors.plugin_active}</span>
                            )}
                        </div>
                    </div>
                    {isAdminUser && user?.branch?.partner_type != 2 && (
                        <>
                            <div className="mb-1 col-md-5 col-12 flex-fill">
                                <label htmlFor="device_id" className="col-form-label fs-14">Device ID</label>
                                <input
                                    type="text"
                                    name="device_id"
                                    value={formik.values.device_id || ''}
                                    className="form-control p-2"
                                    id="device_id"
                                    placeholder="Enter device ID (leave empty to auto-generate)"
                                    onChange={formik.handleChange}
                                />
                                <small className="text-muted">Leave empty to auto-generate a unique ID.</small>
                            </div>
                            <div className="mb-1 col-md-5 col-12 flex-fill">
                                <label htmlFor="number_of_pc" className="col-form-label fs-14">Number of PCs</label>
                                <input
                                    type="number"
                                    name="number_of_pc"
                                    value={formik.values.number_of_pc || 2}
                                    className="form-control p-2"
                                    id="number_of_pc"
                                    placeholder="Max allowed devices"
                                    onChange={formik.handleChange}
                                    min="1"
                                />
                            </div>
                        </>
                    )}
                    {console.log(formik.values)}
                    <div className="mb-1 col-12 flex-fill">
                        <h4 className="mb-3">Assign Permissions</h4>
                        <div className="row mx-auto mt-3">
                            <div className='row'>
                                {filteredPermissions.map((perm) => (
                                    <div className="col-4 permission-item mt-2" key={perm.name}>
                                        <div className='form-check'>
                                            <input
                                                type="checkbox"
                                                value={perm.name}
                                                className="form-check-input"
                                                checked={selectedPermissions.includes(perm.name)}
                                                onChange={() => handleCheckboxChange(perm.name)}
                                            />
                                            <label className="checkbox-label">
                                                <span className="form-check-label">{toTitleCase(perm.name)}</span>
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="my-5 text-end">
                    <button type="button" className="btn btn-light bg-white border-1 border-dark-subtle">Cancel</button>
                    <button type="submit" disabled={formik.isSubmitting} className="btn btn-primary px-3 ms-3">Save</button>
                </div>
            </form >
        </div >
    );
}
export default CreateUser;