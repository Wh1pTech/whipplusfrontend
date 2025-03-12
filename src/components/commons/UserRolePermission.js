
const UserRolePermission = ({ user }) => {

    if (user?.branch?.parent_id) {
        return false;
    }
    return true;
};

export default UserRolePermission;