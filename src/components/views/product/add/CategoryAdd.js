
import React from 'react'

const CategoryAdd=({ type }) => {
    return (
        <div className='container-sm d-flex flex-column gap-3'>
            <div className='d-flex flex-column justify-content-center align-items-start'>
                <label>Category Name</label>
                <input
                    className={`border rounded p-2 `}
                    type="text"
                    name="name"
                    placeholder='Category Name'
                    id="name"
                    style={{ width: "303px" }}

                />
            </div>
            <div>        <button type="submit" className=" text-capitalize btn btn-danger p-2 px-5" >Add {type}</button></div>

        </div>

    )
}

export default CategoryAdd