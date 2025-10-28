import axios from "axios";
import { toast } from "react-toastify";
import { reIssueTokenService } from "./AuthService";
import { v4 as uuidv4 } from 'uuid';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_CONFIG_ACTIVE === 'local' 
    ? 'http://localhost:8080/api/v1/places' 
    : `${import.meta.env.VITE_DEPLOY_BACKEND_URL}/api/v1/places`,
    withCredentials: true,
});


apiClient.interceptors.request.use(
    (config) => {
      const accessToken = sessionStorage.getItem('accessToken');
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }else{
        toast.warning("세션이 만료되었습니다. \n 다시 로그인해주세요.", {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: false,
            draggable: true,
            progress: undefined,
        });
        setTimeout(() => {
            window.location.href = '/auth';
        },2000)
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
);
  
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.data['code']) {
      const tokenErrorCode = error.response.data['code'];
      if (tokenErrorCode !== 'A003') return Promise.reject(error);
      if (tokenErrorCode === 'A003') {
        const refreshToken = sessionStorage.getItem('refreshToken');
        const reissueTokenResponseData = await reIssueTokenService(refreshToken);
        if (reissueTokenResponseData.success){
            const newAccessToken = reissueTokenResponseData.data.accessToken;
            const newRefreshToken = reissueTokenResponseData.data.refreshToken;
            sessionStorage.setItem("accessToken", newAccessToken);
            sessionStorage.setItem("refreshToken", newRefreshToken);
            error.config.headers.Authorization = `Bearer ${newAccessToken}`;
            return apiClient.request(error.config);
        }else{
            toast.warning("로그인 시간이 만료되었습니다. \n 다시 로그인해주세요.", {
                position: "top-center",
                autoClose: 1000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
                progress: undefined,
            });
            sessionStorage.removeItem("accessToken");
            sessionStorage.removeItem("refreshToken"); 
            setTimeout(() => {
                window.location.href = '/auth';
            },2000)
        }
      } else {
        toast.error("인증에 문제가 생겼습니다. \n 다시 로그인해주세요.", {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: false,
            draggable: true,
            progress: undefined,
        });
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("refreshToken"); 
        setTimeout(() => {
            window.location.href = '/auth';
        },2000)
      }
    }
    return Promise.reject(error);
  }
);

export const getPlacesService = async () => {

    try{
        const placeResponse = await apiClient.get('');
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getPlaceDetailService = async (placeId) => {

    try{
        const placeResponse = await apiClient.get(`/${placeId}`);
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getPlacesByKeywordService = async (keyword) => {

    try{
        const placeResponse = await apiClient.get(`/search?keyword=${keyword}`);
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getPlacesByDistService = async (category,isOpen,latitude,longitude) => {

    try{
        const params = new URLSearchParams();
        if (category !== "") params.set("category", category);
        params.set("latitude", latitude);
        params.set("longitude",longitude);
        if (typeof isOpen === "boolean"){
            params.set("isOpen",String(isOpen));
        }
        const placeResponse = await apiClient.get(`/dist?${params.toString()}`);
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getRegionCodeService = async () => {
    try{
        const placeResponse = await apiClient.get(`/region`);
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
}
export const getPlacesByFilterService = async (category,region,isParking,isOpen,isInside,isOutside) => {

    try{
        const params = new URLSearchParams();

        params.set("category", category);
        if (region != null && region !== "") params.set("region", region);
        if (typeof isParking === "boolean") params.set("isParking", String(isParking));
        if (typeof isOpen === "boolean") params.set("isOpen", String(isOpen));
        if (typeof isInside === "boolean") params.set("isInside", String(isInside));
        if (typeof isOutside === "boolean") params.set("isOutside", String(isOutside));

        const placeResponse = await apiClient.get(`/filter?${params.toString()}`);
        return await placeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const saveBookmarkService = async (placeId) => {

    try{
        const idempotencyKey = uuidv4();
        const bookmakrResponse = await apiClient.post(`/bookmark/${placeId}`,null,{ headers: { 'Idempotency-Key': idempotencyKey }});
        return await bookmakrResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getBookmarkService = async () => {

    try{
        const bookmakrResponse = await apiClient.get(`/bookmark`);
        return await bookmakrResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const isBookmarkService = async (placeId) => {

    try{
        const bookmakrResponse = await apiClient.get(`/bookmark/${placeId}`);
        return await bookmakrResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const deleteBookmarkService = async (bookmarkId) => {

    try{
        const bookmakrResponse = await apiClient.delete(`/bookmark/${bookmarkId}`);
        return await bookmakrResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
};

export const getRouteInfoService = async (statLatitude,statLongitude,desLatitude,desLongitude)  => {
     
    try{
        const params = new URLSearchParams();
        params.set("statLatitude", statLatitude);
        params.set("statLongitude", statLongitude);
        params.set("desLatitude", desLatitude);
        params.set("desLongitude", desLongitude);

        const routeResponse = await apiClient.get(`/kakao/route?${params.toString()}`);
        return await routeResponse.data;
    }catch(error){
        if (error.response){
            return error.response.data;
        }
        toast.error(`일시적 네트워크 오류입니다.\n 잠시 후 다시 시도해주세요.`, {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        return { success : false }
    }
}