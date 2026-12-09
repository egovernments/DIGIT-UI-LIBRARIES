import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { Digit3Request } from "../services/atoms/Utils/Digit3Request";

/**
 * Reads from a DIGIT 3.0 service. The DIGIT 3.0 counterpart of useCustomAPIHook: same result, but the call is sent
 * with Digit3Request (bearer token, no RequestInfo, no added parameters), and it is a GET unless a method is given.
 *
 * @example
 * const { isLoading, data } = Digit.Hooks.useDigit3API({
 *   url: "/mdms-v2/v2",
 *   params: { schemaCode: "tenant.citymodule", isActive: true, limit: 100 },
 *   config: { select: (data) => data?.mdms?.map((record) => record.data) },
 * });
 *
 * @returns {Object} { isLoading, isFetching, data, refetch, revalidate }
 */
const useDigit3API = ({ url, params = {}, body, method = "GET", headers = {}, config = {}, changeQueryName = "Random", options = {} }) => {
  const client = useQueryClient();

  const stableParams = useMemo(() => JSON.stringify(params), [params]);
  const stableBody = useMemo(() => JSON.stringify(body), [body]);
  const queryKey = useMemo(() => ["DIGIT3", method, url, changeQueryName, stableParams, stableBody], [method, url, changeQueryName, stableParams, stableBody]);

  const { isLoading, isFetching, data, refetch, error } = useQuery({
    queryKey,
    queryFn: async () => (await Digit3Request({ url, method, params, data: body, headers, ...options })) || null,
    gcTime: options?.cacheTime || 1000,
    staleTime: options?.staleTime || 5000,
    retry: 2,
    refetchOnWindowFocus: false,
    ...config,
  });

  return {
    isLoading,
    isFetching,
    data,
    error,
    refetch,
    revalidate: () => {
      if (data) {
        client.invalidateQueries({ queryKey });
      }
    },
  };
};

export default useDigit3API;
