import dynamic from "next/dynamic";
import React from "react";

const UserUpdatePage = dynamic(() => import("../../../../components/views/users/Update"), { ssr: false });

const UserUpdate = () => {
    return (
        <UserCreatePage />
    )
}
export default UserUpdatePage;