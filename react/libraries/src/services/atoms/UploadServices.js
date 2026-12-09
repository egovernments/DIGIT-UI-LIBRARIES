import Axios from "axios";
import Urls from "./urls";
import { isDigit3 } from "./Utils/platform";

// DIGIT 3.0: POST /filestore/v3/files/upload (multipart: file, module) and GET /filestore/v3/files/download-urls.
// The tenant comes from the login token. "module" must be a document category of the tenant.
const uploadUrl = (tenantInfo) => (isDigit3() ? Urls.FileStoreV3 : `${Urls.FileStore}${tenantInfo}`);
export const UploadServices = {
  Filestorage: async (module, filedata, tenantId) => {
    const formData = new FormData();

    formData.append("file", filedata, filedata.name);
    formData.append("tenantId", tenantId);
    formData.append("module", module);
    let tenantInfo=window?.globalConfigs?.getConfig("ENABLE_SINGLEINSTANCE")?`?tenantId=${tenantId}`:"";
    var config = {
      method: "post",
      url: uploadUrl(tenantInfo),   
      data: formData,
      headers: { "auth-token": Digit.UserService.getUser() ? Digit.UserService.getUser()?.access_token : null},
    };

    return Axios(config);
  },

  MultipleFilesStorage: async (module, filesData, tenantId) => {
    const formData = new FormData();
    const filesArray = Array.from(filesData)
    filesArray?.forEach((fileData, index) => fileData ? formData.append("file", fileData, fileData.name) : null);
    formData.append("tenantId", tenantId);
    formData.append("module", module);
    let tenantInfo=window?.globalConfigs?.getConfig("ENABLE_SINGLEINSTANCE")?`?tenantId=${tenantId}`:"";
    var config = {
      method: "post",
      url: uploadUrl(tenantInfo), 
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data',"auth-token": Digit.UserService.getUser().access_token },
    };

    return Axios(config);
  },

  Filefetch: async (filesArray, tenantId) => {
    if (isDigit3()) {
      // The answer has the 2.9 shape: { fileStoreIds: [{ id, url }], [id]: url }. The url is a path on the gateway.
      return Axios({ method: "get", url: Urls.FileFetchV3, params: { fileStoreIds: filesArray?.join(",") } });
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
