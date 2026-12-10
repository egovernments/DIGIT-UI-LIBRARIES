import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MdmsService } from "../services/elements/MDMS";
import useCustomAPIHook from "./useCustomAPIHook";
import Urls from "../services/atoms/urls";
import _ from "lodash";
import { isDigit3 } from "../services/atoms/Utils/platform";
import { searchMdmsV3 } from "../services/elements/MDMSV3";
/**
 * Custom hook which can be used to
 * make a single hook a module to get multiple masterdetails with/without filter
 *
 * @author jagankumar-egov
 *
 * @example
 * // returns useQuery object
 * Digit.Hooks.useCustomMDMS(
 *          "stateid",
 *          "modulename",
 *          [
 *              { name:"masterdetail1",filter:"[?(@.active == true)]"},
 *              { name:"masterdetail2" }
 *          ],
 *          { // all configs supported by the usequery
 *              default:(data)=>{
 *                          format
 *                          return formattedData;
 *                          }
 *          })
 *
 * @returns {Object} Returns the object of the useQuery from react-query.
 */
const useCustomMDMS = (tenantId, moduleName, masterDetails = [], config = {}, mdmsv2 = false) => {
  // Add safe checks for invalid parameters
  const isValidModuleName = moduleName && typeof moduleName === 'string' && moduleName.trim() !== "";
  const isValidMasterDetails = Array.isArray(masterDetails) && masterDetails.length > 0 &&
    masterDetails.every(detail => detail?.name && typeof detail.name === 'string' && detail.name.trim() !== "");

  // Determine if the hook should be enabled - respect config.enabled if provided, force to boolean
  const configEnabled = config.enabled !== undefined ? Boolean(config.enabled) : true;
  const shouldFetch = Boolean(isValidModuleName && isValidMasterDetails && configEnabled);

  if (mdmsv2 && isDigit3()) {
    // DIGIT 3.0: one GET per master, put back into the 2.9 answer. Same defaults and same result as useCustomAPIHook.
    const queryClient = useQueryClient();
    const queryKey = ["mdms-v3", `mdms-v2-dropdowns${mdmsv2?.schemaCode || ""}`, moduleName, JSON.stringify(masterDetails)];
    const { isLoading, isFetching, data, refetch } = useQuery({
      queryKey,
      queryFn: () => searchMdmsV3({ moduleDetails: [{ moduleName, masterDetails }] }),
      gcTime: 1000,
      staleTime: 5000,
      retry: 2,
      refetchOnWindowFocus: false,
      ...config,
      enabled: Boolean(shouldFetch),
      select: (response) => {
        if (config.select) {
          try {
            return config.select(response.MdmsRes);
          } catch (error) {
            console.error("Error in MDMS select function:", error);
            return [];
          }
        }
        return response;
      },
    });
    return {
      isLoading,
      isFetching,
      data,
      refetch,
      revalidate: () => {
        if (data) {
          queryClient.invalidateQueries({ queryKey });
        }
      },
    };
  }

  if (mdmsv2) {
    // Here call the mdmsv2 api and return the options array
    return useCustomAPIHook({
      url: Urls.MDMS_V2,
      params: {},
      changeQueryName: `mdms-v2-dropdowns${mdmsv2?.schemaCode || ''}`,
      body: {
        MdmsCriteria: {
          // tenantId, //changing here to send user's tenantId always whether stateId or city
          tenantId: Digit.ULBService.getCurrentTenantId(),
          moduleDetails: [
            {
              moduleName: moduleName || "",
              masterDetails: masterDetails || [],
            },
          ],
        },
      },
      config: {
        ...config,
        enabled: Boolean(shouldFetch && mdmsv2),
        select: (response) => {
          //mdms will be an array of master data
          //published this change in 1.8.2-beta.7
          if (config.select) {
            try {
              return config.select(response.MdmsRes);
            } catch (error) {
              console.error("Error in MDMS select function:", error);
              return [];
            }
          }
          return response;
        },
      },
    });
  }

  // Creating a stable query key - using placeholder values when disabled to avoid undefined comparisons
  const stableQueryKey = shouldFetch 
    ? [tenantId, moduleName, masterDetails]
    : ["useCustomMDMS", "disabled"];

  return useQuery({
    queryKey: stableQueryKey,
    queryFn: () => {
      // Only make the API call if parameters are valid
      if (!shouldFetch) {
        console.warn("Invalid MDMS parameters, skipping API call");
        return Promise.resolve(null);
      }
      return MdmsService.getMultipleTypesWithFilter(tenantId, moduleName, masterDetails);
    },
    // Spread config first, then override enabled to ensure our logic takes precedence
    ...config,
    enabled: Boolean(shouldFetch),
  });
};

export default useCustomMDMS;
