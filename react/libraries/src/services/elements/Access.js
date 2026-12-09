import { ServiceRequest } from "../atoms/Utils/Request";
import Urls from "../atoms/urls";
import { isDigit3 } from "../atoms/Utils/platform";
import { readMasterV3 } from "./MDMSV3";

/**
 * DIGIT 3.0 has no access service. Its answer is put together here from the two masters that service read:
 * the role's action ids (ACCESSCONTROL-ROLEACTIONS.roleactions) and the enabled actions
 * (ACCESSCONTROL-ACTIONS-TEST.actions-test).
 */
const getAccessControlV3 = async (roles = []) => {
  const [actions, ...roleActions] = await Promise.all([
    readMasterV3("ACCESSCONTROL-ACTIONS-TEST.actions-test", "[?(@.enabled==true)]"),
    ...roles.map((role) => readMasterV3("ACCESSCONTROL-ROLEACTIONS.roleactions", `[?(@.rolecode=='${role}')]`)),
  ]);
  const allowed = new Set(roleActions.flat().map((roleAction) => String(roleAction.actionid)));
  return { actions: actions.filter((action) => allowed.has(String(action.id))) };
};

const AccessControlService = {
  getAccessControl: (roles = []) =>
    isDigit3()
      ? getAccessControlV3(roles)
      : ServiceRequest({
          url: Urls.access_control,
          method: "POST",
          auth: true,
          useCache: true,
          userService: true,
          data: {
            roleCodes: roles,
            tenantId: Digit.ULBService.getStateId(),
            actionMaster: "actions-test",
            enabled: true,
          },
          reqTimestamp: true,
        }),
};
export default AccessControlService;
