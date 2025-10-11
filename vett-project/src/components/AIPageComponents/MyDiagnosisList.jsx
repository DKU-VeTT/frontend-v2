import { getMyDiagnosisService, getImageService } from "../../api/AIRecordService";
import { useState, useEffect } from "react";
import classes from "./MyDiagnosisList.module.css";
import MyDiagnosis from "./MyDiagnosis";
import { deleteDiagnosisService } from "../../api/AIRecordService";
import { toast } from "react-toastify";

const MyDiagnosisList = () => {

    const [diagnosisData,setDiagnosisData] = useState([]);
    const deleteDiagnosisHandler = async (id) => {
      const deleteResponse = await deleteDiagnosisService(id);
      if (deleteResponse.success){
         toast.success(`진단 결과 삭제를 삭제하였습니다.`, {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }else{
         toast.error(`진단 결과 삭제를 실패하였습니다.\n ${error.message}`, {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }
      fetchMyDiagnosisData();
    };

    const fetchMyDiagnosisData = async () => {
        const diagnosisResponse = await getMyDiagnosisService();
        const enriched = await Promise.all(
            diagnosisResponse.data.map(async (item) => {
            const [orig] = await Promise.all([
                getImageService(item.originalImageId),
            ]);
            const originalImageUrl = URL.createObjectURL(orig);
            return {
                    ...item,
                    originalImageUrl,
                };
            })
        );
        setDiagnosisData(enriched);
    };
    useEffect(() => {
        fetchMyDiagnosisData();
    },[]);

    return (
        <>
            <div className={classes.pageWrapper}>
                <p className={classes.description}>총 {diagnosisData.length}건의 결과가 존재합니다.</p>
                {diagnosisData.map((it) => (
                    <MyDiagnosis onDelete={deleteDiagnosisHandler} key={it.id} it={it} onSelect={() => onSelect(it)} />
                ))}
            </div>
        </>
    );
};

export default MyDiagnosisList;