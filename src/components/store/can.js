import { Ability, AbilityBuilder } from "@casl/ability";
import { PROFILE_KEY } from '../constants/AuthConstant';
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
    if (sUser) {
        sUser = JSON.parse(sUser);
    }
    ability.update(defineRulesFor(sUser?.roleId?.permissions || []));
}

const defineRulesFor = (permissions) => {
    const { can, rules } = new AbilityBuilder();


    if (permissions) {
        permissions.forEach((p) => {
            can('access', p.key);
        });
    }

    return rules;
};