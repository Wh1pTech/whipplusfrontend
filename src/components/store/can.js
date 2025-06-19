import { Ability, AbilityBuilder } from "@casl/ability";
import { PROFILE_KEY, PROFILE_PERMISSION } from '../constants/AuthConstant';
import { ROLE, switchBranchPermisson } from '../constants/AppConstant';

const ability = new Ability();

export default (action, subject) => {

    setUserPermissions();

    let user = localStorage.getItem(PROFILE_KEY) || "";
    if (user) {
        user = JSON.parse(user);
    }

    if ((user.role === ROLE.SUPERADMIN)) {
        return true;
    }
    return ability.can(action, subject);
};

export const getSuperAdminAccess = () => {
    let user = localStorage.getItem(PROFILE_KEY) || "";
    if (user) {
        user = JSON.parse(user);
    }

    if (user.role === ROLE.SUPERADMIN) {
        return true;
    }
    return false;
}


export const setUserPermissions = () => {
    let sUser = localStorage.getItem(PROFILE_KEY) || "";
    let permissions = localStorage.getItem(PROFILE_PERMISSION) || "";
    // console.log('********sUser', permissions);
    if (permissions) {
        permissions = JSON.parse(permissions);
    }
    if (permissions && permissions.length) {
        // console.log('*******permissions', permissions);

        ability.update(defineRulesFor(permissions && permissions.length ? permissions : []));
    }
}

const defineRulesFor = (permissions) => {
    const { can, rules } = new AbilityBuilder();

    const active_user_id = localStorage.getItem('active_user_id') || "";
    // console.log('********active_user_id', active_user_id);
    if (active_user_id) {
        const currentHour = new Date().getHours();
        // console.log("Current hour:", currentHour);
        // Disable all permissions from 8 PM (20) to 7 AM (6)
        if (currentHour >= 20 || currentHour < 7) {
            // console.log("Access denied: outside of allowed time (8 PM - 7 AM)", switchBranchPermisson);

            return rules; // Empty rules
        } else {
            // console.log("Access granted: within allowed time (8 AM - 8 PM)", switchBranchPermisson);
            switchBranchPermisson.forEach((p) => {
                // console.log("****************p.key", p.key, p);
                can('access', p.key ?? p);
            }
            );
            return rules; // Return the rules with the permissions
        }
    } else {

        if (permissions) {
            permissions.forEach((p) => {
                // console.log("****************p.key", p.key, p);
                can('access', p.key ?? p);
            });
        }
        // console.log('********rules', rules);
        return rules;

    }
};