import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Digit3Request } from "../services/atoms/Utils/Digit3Request";

/**
 * Writes to a DIGIT 3.0 service. The DIGIT 3.0 counterpart of useCustomAPIMutationHook: same result, but the call is
 * sent with Digit3Request (bearer token, no RequestInfo, no added parameters).
 *
 * @example
 * const mutation = Digit.Hooks.useDigit3Mutation({ url: "/mdms-v2/v2", method: "POST" });
 * mutation.mutate({ body: { Mdms: [record] } }, { onSuccess, onError });
 *
 * @returns {Object} the mutation, with isLoading and revalidate
 */
const useDigit3Mutation = ({ url, method = "POST", params = {}, body = {}, headers = {}, config = {}, changeQueryName = "Random" }) => {
  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data) =>
      Digit3Request({
        url,
        method,
        params: { ...params, ...data?.params },
        data: { ...body, ...data?.body },
        headers: { ...headers, ...data?.headers },
      }),
    gcTime: 0,
    ...config,
  });

  const { isPending: isLoading, data, isSuccess, isError, isIdle, mutate, mutateAsync, ...rest } = mutation;

  return {
    ...rest,
    isLoading,
    data,
    isSuccess,
    isError,
    isIdle,
    mutate,
    mutateAsync,
    revalidate: () => {
      if (data) {
        // Refresh every useDigit3API read of the same url (its keys are ["DIGIT3", method, url, ...]).
        client.invalidateQueries({ predicate: (query) => query.queryKey?.[0] === "DIGIT3" && query.queryKey?.[2] === url });
      }
    },
  };
};

export default useDigit3Mutation;
