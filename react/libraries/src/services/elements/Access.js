import { ServiceRequest } from "../atoms/Utils/Request";
import Urls from "../atoms/urls";
import { isDigit3 } from "../atoms/Utils/platform";
import { MAX_PAGE_SIZE, readMasterV3 } from "./MDMSV3";

/**
 * DIGIT 3.0 has no access service. Its answer is put together here from the two masters that service read:
 * the role's action ids (ACCESSCONTROL-ROLEACTIONS.roleactions) and the enabled actions
 * (ACCESSCONTROL-ACTIONS-TEST.actions-test).
 *
 * Only the actions the UI shows are read: menu entries (url "url", the side bar) and home page cards
 * (url "card"). The other actions are API paths, which DIGIT 3.0 checks at the gateway and the UI never uses.
 */
const UI_ACTION_KINDS = ["url", "card"];

const getAccessControlV3 = async (roles = []) => {
  // The role-action master holds thousands of records, so it is read 1000 at a time instead of the usual 100.
  const bigMaster = { pageSize: MAX_PAGE_SIZE };
  const [roleActions, ...actionsByKind] = await Promise.all([
    Promise.all(roles.map((role) => readMasterV3("ACCESSCONTROL-ROLEACTIONS.roleactions", `[?(@.rolecode=='${role}')]`, bigMaster))),
    ...UI_ACTION_KINDS.map((kind) => readMasterV3("ACCESSCONTROL-ACTIONS-TEST.actions-test", `[?(@.enabled==true && @.url=='${kind}')]`, bigMaster)),
  ]);
  const allowed = new Set(roleActions.flat().map((roleAction) => String(roleAction.actionid)));
  return { actions: actionsByKind.flat().filter((action) => allowed.has(String(action.id))) };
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
