import { Ability, AbilityBuilder } from "@casl/ability";
import { PROFILE_KEY, PROFILE_PERMISSION } from '../constants/AuthConstant';
import { ROLE } from '../constants/AppConstant';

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
    console.log('********sUser', permissions);
    if (permissions) {
        permissions = JSON.parse(permissions);
    }
    console.log('*******permissions', permissions);
    ability.update(defineRulesFor(permissions || []));
}

const defineRulesFor = (permissions) => {
    const { can, rules } = new AbilityBuilder();


    if (permissions) {
        permissions.forEach((p) => {
            console.log("****************p.key", p.key, p);
            can('access', p.key ?? p);
        });
    }
    console.log('********rules',rules);
    return rules;
};