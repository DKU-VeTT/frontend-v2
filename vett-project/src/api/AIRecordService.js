import axios from "axios";
import { toast } from "react-toastify";
import { reIssueTokenService } from "./AuthService";
import { v4 as uuidv4 } from 'uuid';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_CONFIG_ACTIVE === 'local' 
    ? 'http://localhost:8080/api/v1/ai/record' 
    : `${import.meta.env.VITE_DEPLOY_BACKEND_URL}/api/v1/ai/record`,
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


export const getAllChatHistoryService = async (sessionId) => {

    try{
        const chatBotResponse = await apiClient.get(`/chatbot/${sessionId}`);
        return await chatBotResponse.data;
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

export const saveChatHistoryService = async (chatBotCreateRequest) => {

    try{
        const chatBotResponse = await apiClient.post('/chatbot', chatBotCreateRequest);
        return await chatBotResponse.data;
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

export const getMyChatBotService = async () => {

    try{
        const chatBotResponse = await apiClient.get('/chatbot/rooms');
        return await chatBotResponse.data;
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

export const saveNewChatBotRoomService = async (title) => {

    try{
        const idempotencyKey = uuidv4();
        const chatBotResponse = await apiClient.post('/chatbot/room',null, { 
            headers: { 'Idempotency-Key': idempotencyKey },
            params: { title } },{    
        });
        return await chatBotResponse.data;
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

export const deleteChatBotService = async (sessionId) => {

    try{
        const chatBotResponse = await apiClient.delete(`/chatbot/room/${sessionId}`);
        return await chatBotResponse.data;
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

export const editChatBotService = async (sessionId, title) => {

  try{
      const chatBotResponse = await apiClient.patch(`/chatbot/room/${sessionId}/${title}`);
      return await chatBotResponse.data;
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

export const getMyDiagnosisService = async () => {

  try{
      const diagnosisResponse = await apiClient.get(`/diagnosis`);
      return await diagnosisResponse.data;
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

export const saveDiagnosisService = async (file,data) => {

  try{
        const idempotencyKey = uuidv4();
        const formData = new FormData();
        formData.append("file", file);
        const json = new Blob([JSON.stringify(data)], { type: "application/json" });
        formData.append("data", json, "data.json");
        const diagnosisResponse = await apiClient.post(`/diagnosis`,formData,
            { 
                headers: { 'Idempotency-Key': idempotencyKey },
            }
        );
      return await diagnosisResponse.data;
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

export const deleteDiagnosisService = async (id) => {

  try{
      const diagnosisResponse = await apiClient.delete(`/diagnosis/${id}`);
      return await diagnosisResponse.data;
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

export const getImageService = async (id) => {

  try{
    
        const diagnosisResponse = await apiClient.get(`/diagnosis/file/${id}`, {
            responseType: 'blob',
        });
        return await diagnosisResponse.data;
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