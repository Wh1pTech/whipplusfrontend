
const UserRolePermission = (user) => {
    if (!user?.parent_branch_id) {
        return true;
    } else {
        return false;
    }

};

export default UserRolePermission;