import Axios from "axios";
import Urls from "./urls";
import { isDigit3 } from "./Utils/platform";
import { Digit3Request } from "./Utils/Digit3Request";

/**
 * DIGIT 3.0 filestore: POST /filestore/v3/files/upload (multipart: file, module) and
 * GET /filestore/v3/files/download-urls. The tenant comes from the login token. "module" must be a document
 * category of the tenant. Callers read the axios response of the 2.9 calls, so the answer is given as { data }.
 */
const uploadV3 = async (module, files) => {
  const formData = new FormData();
  files.filter(Boolean).forEach((file) => formData.append("file", file, file.name));
  formData.append("module", module);
  return { data: await Digit3Request({ method: "POST", url: Urls.FileStoreV3, data: formData }) };
};
export const UploadServices = {
  Filestorage: async (module, filedata, tenantId) => {
    if (isDigit3()) return uploadV3(module, [filedata]);
    const formData = new FormData();

    formData.append("file", filedata, filedata.name);
    formData.append("tenantId", tenantId);
    formData.append("module", module);
    let tenantInfo=window?.globalConfigs?.getConfig("ENABLE_SINGLEINSTANCE")?`?tenantId=${tenantId}`:"";
    var config = {
      method: "post",
      url:`${Urls.FileStore}${tenantInfo}`,   
      data: formData,
      headers: { "auth-token": Digit.UserService.getUser() ? Digit.UserService.getUser()?.access_token : null},
    };

    return Axios(config);
  },

  MultipleFilesStorage: async (module, filesData, tenantId) => {
    if (isDigit3()) return uploadV3(module, Array.from(filesData));
    const formData = new FormData();
    const filesArray = Array.from(filesData)
    filesArray?.forEach((fileData, index) => fileData ? formData.append("file", fileData, fileData.name) : null);
    formData.append("tenantId", tenantId);
    formData.append("module", module);
    let tenantInfo=window?.globalConfigs?.getConfig("ENABLE_SINGLEINSTANCE")?`?tenantId=${tenantId}`:"";
    var config = {
      method: "post",
      url:`${Urls.FileStore}${tenantInfo}`, 
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data',"auth-token": Digit.UserService.getUser().access_token },
    };

    return Axios(config);
  },

  Filefetch: async (filesArray, tenantId) => {
    if (isDigit3()) {
      // Same answer as 2.9: { fileStoreIds: [{ id, url }], [id]: url }. The url is a path on the gateway.
      return { data: await Digit3Request({ url: Urls.FileFetchV3, params: { fileStoreIds: filesArray?.join(",") } }) };
    }
    let tenantInfo=window?.globalConfigs?.getConfig("ENABLE_SINGLEINSTANCE")?`?tenantId=${tenantId}`:"";
    var config = {
      method: "get",
      url:`${Urls.FileFetch}${tenantInfo}`, 
      params: {
        tenantId: tenantId,
        fileStoreIds: filesArray?.join(","),
      },
    };
    const res = await Axios(config);
    return res;
  },
};
