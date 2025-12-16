import React from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import { 
    // deletePostCodeAction, 
    updatePostCodesAction 
} from "@/components/actions/DocumentActions";
// import { confirmAlert } from "react-confirm-alert";
import { useSelector } from "react-redux";
import UserRolePermission from "@/components/commons/UserRolePermission";

// Custom CSS to hide scrollbars
const hideScrollbarStyle = {
    overflowY: 'auto',
    maxHeight: '120px',
    scrollbarWidth: 'none', // Firefox
    msOverflowStyle: 'none', // IE and Edge
};

const schema = yup.object().shape({
    region: yup.string().required('Name is a required field'),
    zipcode: yup.string().required('PostCode is required')
});


const ZipCodeForm = ({ code, updatePostCode }) => {
    const user = useSelector(state => state.data.user);
    
    // Helper function to get delivery days display
    const getDeliveryDaysDisplay = (code) => {
        if (code.all_days_delivery) {
            return "All Days";
        }
        
        const days = [];
        if (code.monday_delivery) days.push("Mon");
        if (code.tuesday_delivery) days.push("Tue");
        if (code.wednesday_delivery) days.push("Wed");
        if (code.thursday_delivery) days.push("Thu");
        if (code.friday_delivery) days.push("Fri");
        if (code.saturday_delivery) days.push("Sat");
        if (code.sunday_delivery) days.push("Sun");
        
        return days.length > 0 ? days.join(", ") : "No Delivery";
    };

    // Helper function to handle all days delivery toggle
    const handleAllDaysToggle = (checked) => {
        if (checked) {
            // If "All Days" is checked, uncheck all individual days
            formik.setFieldValue('all_days_delivery', true);
            formik.setFieldValue('monday_delivery', false);
            formik.setFieldValue('tuesday_delivery', false);
            formik.setFieldValue('wednesday_delivery', false);
            formik.setFieldValue('thursday_delivery', false);
            formik.setFieldValue('friday_delivery', false);
            formik.setFieldValue('saturday_delivery', false);
            formik.setFieldValue('sunday_delivery', false);
        } else {
            formik.setFieldValue('all_days_delivery', false);
        }
    };

    // Helper function to handle individual day toggle
    const handleDayToggle = (dayField, checked) => {
        formik.setFieldValue(dayField, checked);
        // If any individual day is checked, uncheck "All Days"
        if (checked) {
            formik.setFieldValue('all_days_delivery', false);
        }
    };
    
    const formik = useFormik({
        initialValues: {
            id: code.id,
            zipcode: code.zipcode || "",
            region: code.region || "",
            monday_delivery: code.monday_delivery || false,
            tuesday_delivery: code.tuesday_delivery || false,
            wednesday_delivery: code.wednesday_delivery || false,
            thursday_delivery: code.thursday_delivery || false,
            friday_delivery: code.friday_delivery || false,
            saturday_delivery: code.saturday_delivery || false,
            sunday_delivery: code.sunday_delivery || false,
            all_days_delivery: code.all_days_delivery || false
        },
        enableReinitialize: true,
        validationSchema: schema,
        onSubmit: (values, actions) => {
            let payload = {
                zipcode: values.zipcode,
                region: values.region,
                monday_delivery: values.monday_delivery,
                tuesday_delivery: values.tuesday_delivery,
                wednesday_delivery: values.wednesday_delivery,
                thursday_delivery: values.thursday_delivery,
                friday_delivery: values.friday_delivery,
                saturday_delivery: values.saturday_delivery,
                sunday_delivery: values.sunday_delivery,
                all_days_delivery: values.all_days_delivery
            };
            let id = values.id;
            actions.setSubmitting(true);
            if (UserRolePermission(user)) {
                updatePostCodesAction(id, payload, (response, err) => {
                    if (response) {
                        actions.setSubmitting(false);
                        updatePostCode(); // Refresh the list
                    } else {
                        console.log(err);
                        actions.setSubmitting(false);
                    }
                });
            }
        }
    });


    // const deletePostCode = (id) => {
    //     confirmAlert({
    //         title: 'Postcode',
    //         message: 'Are you sure. You want to delete this postcode.',
    //         buttons: [
    //             {
    //                 label: 'Yes',
    //                 onClick: () =>
    //                     deletePostCodeAction(id, (response, err) => {
    //                         if (response) {
    //                             updatePostCode();
    //                         } else {
    //                             console.log(err);
    //                         }
    //                     })
    //             },
    //             {
    //                 label: 'No',
    //                 onClick: () => { }
    //             }
    //         ]
    //     });
    // }

    return (
        <>
            <style>
                {`
                    .hide-scrollbar::-webkit-scrollbar {
                        display: none;
                    }
                `}
            </style>
            <div className="card mb-3 p-3" style={{ minHeight: '300px', height: '300px', width: '100%' }}>
                <form onSubmit={formik.handleSubmit}>
                <div className="d-flex flex-column gap-2 h-100">
                    <div className="d-flex gap-2 align-items-center">
                        <input 
                            type="text" 
                            name="zipcode" 
                            value={formik.values.zipcode} 
                            id="zipcode" 
                            className='form-control p-2' 
                            onChange={formik.handleChange} 
                        />
                        {UserRolePermission(user) && (
                            <>
                                <i 
                                    type="button" 
                                    onClick={formik.handleSubmit} 
                                    className="bi text-success bi-check-square-fill fs-4 my-auto"
                                    title="Save changes"
                                ></i>
                                {/* <i 
                                    type="button" 
                                    className="bi text-danger bi-trash3-fill fs-4" 
                                    onClick={() => deletePostCode(code.id)}
                                    title="Delete postcode"
                                ></i> */}
                            </>
                        )}
                    </div>
                    
                    {/* Delivery Days Editing */}
                    <div className="mt-3 flex-grow-1 d-flex flex-column">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <span className="fw-semibold text-muted small">Delivery Days:</span>
                            <span className={`badge ${formik.values.all_days_delivery ? 'bg-success' : 
                                (formik.values.monday_delivery || formik.values.tuesday_delivery || formik.values.wednesday_delivery || 
                                 formik.values.thursday_delivery || formik.values.friday_delivery || formik.values.saturday_delivery || 
                                 formik.values.sunday_delivery) ? 'bg-primary' : 'bg-secondary'}`}>
                                {getDeliveryDaysDisplay(formik.values)}
                            </span>
                        </div>
                        
                        {/* All Days Toggle */}
                        <div className="mb-2">
                            <div className="form-check">
                                <input 
                                    className="form-check-input" 
                                    type="checkbox" 
                                    id="all_days_delivery"
                                    checked={formik.values.all_days_delivery}
                                    onChange={(e) => handleAllDaysToggle(e.target.checked)}
                                />
                                <label className="form-check-label fw-semibold" htmlFor="all_days_delivery">
                                    All Days Delivery
                                </label>
                            </div>
                        </div>
                        
                        {/* Individual Day Checkboxes */}
                        {!formik.values.all_days_delivery && (
                            <div 
                                className="mb-2 flex-grow-1 hide-scrollbar" 
                                style={hideScrollbarStyle}
                            >
                                <div className="row g-1" style={{ overflowX: 'hidden' }}>
                                    {[
                                        { key: 'monday_delivery', label: 'Monday', shortLabel: 'Mon' },
                                        { key: 'tuesday_delivery', label: 'Tuesday', shortLabel: 'Tue' },
                                        { key: 'wednesday_delivery', label: 'Wednesday', shortLabel: 'Wed' },
                                        { key: 'thursday_delivery', label: 'Thursday', shortLabel: 'Thu' },
                                        { key: 'friday_delivery', label: 'Friday', shortLabel: 'Fri' },
                                        { key: 'saturday_delivery', label: 'Saturday', shortLabel: 'Sat' },
                                        { key: 'sunday_delivery', label: 'Sunday', shortLabel: 'Sun' }
                                    ].map((day) => (
                                        <div key={day.key} className="col-6 col-md-4">
                                            <div className="form-check">
                                                <input 
                                                    className="form-check-input" 
                                                    type="checkbox" 
                                                    id={day.key}
                                                    checked={formik.values[day.key]}
                                                    onChange={(e) => handleDayToggle(day.key, e.target.checked)}
                                                />
                                                <label className="form-check-label small" htmlFor={day.key}>
                                                    {day.shortLabel}
                                                </label>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                   
                    </div>
                </div>
            </form>
        </div>
        </>
    )
}
export default ZipCodeForm;