import React, { useState, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import classes from './DiagnosisEye.module.css';
import { BsUpload } from "react-icons/bs";
import { toast } from "react-toastify";
import DiagnosisModal from './DiagnosisModal';
import { MdKeyboardArrowRight } from "react-icons/md";
import { getAiModelResultService } from '../../api/AiService';
import { saveDiagnosisService } from '../../api/AIRecordService';
import NiceSelect from '../LayoutComponents/NiceSelect';

const SEVERITY_KR = {
  "매우 높음" : "VERY_HIGH",
  "높음" : "HIGH",
  "보통" : "NORMAL",
  "낮음" : "LOW",
  "매우 낮음" : "VERY_LOW"
};

const DiagnosisEye = () => {
    
  const [image, setImage] = useState(null);
  const [species, setSpecies] = useState('dog');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef();

  const speciesOption = useMemo(() => {
    const entries = [
      ["dog", "강아지"],
      ["cat", "고양이"],
    ];
    return entries.map(([value, label]) => ({ value, label }));
  }, []);

  const [isModal,setIsModal] = useState(false);
  
  const saveDiagnosisHandler = async (result) => {
      const s_data = {
        ...result.data,
        description : result.data.description,
        severityLevel : SEVERITY_KR[result.data.severityLevel]
      }
      const saveResponse = await saveDiagnosisService(
        result.file, s_data
      );
      if (saveResponse.success){
        toast.success('진단 결과를 저장하였습니다. \n 나의 진단 목록에서 확인할 수 있습니다.', {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        closeModal();
      }else{
        toast.error('진단 결과 저장에 실패하였습니다. 다시 시도해주세요.', {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
      }
  };
  const closeModal = () => {
      setIsModal(false);
  };

  const handleImageChange = (file) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.warning('사진 이미지를 업로드해주세요.', {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
      });
      return;
    }

    setLoading(true);
    setResult(null);
    
    const formData = new FormData();
    formData.append('file', image);
    formData.append('description',description);
    formData.append('species',species);
    const modelResponse = await getAiModelResultService(formData);
    if (modelResponse.success){
        const data = modelResponse.data;
        const s_desc = description ?  description : "증상에 대한 부가 설명을 기록하지 않았습니다.";
        setResult({
          imageUrl : URL.createObjectURL(image),
          data : {
              diseaseName : data.diseaseName,
              confidenceScore: data.confidenceScore,
              diagnosisResult: data.diagnosisResult,
              severityLevel: data.severityLevel,
              description : s_desc,
              diagnosisType : "EYE",
          },
          file : image
        })
        setIsModal(true);
    }else{
      toast.error(`진단 중 오류가 발생하였습니다. \n ${error.message}`, {
        position: "top-center",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    }
    setPreview(null);
    setImage(null);
    setDescription('');
    setSpecies('dog');
    setLoading(false);
  };

  return (
    <motion.div
      className={classes.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <form className={classes.form} onSubmit={handleSubmit}>
        <div className={classes.flexContainer}>
          <div className={classes.selectContainer}>
            <label className={classes.label}>동물 선택 <span className={classes.required}>*</span></label>
            <NiceSelect
              ariaLabel="동물 선택"
              options={speciesOption}
              value={species}
              onChange={setSpecies}
              placeholder="전체"
            />
          </div>
          <div className={classes.imageContainer}>
              <label className={classes.label}>안구 이미지 업로드 <span className={classes.required}>*</span></label>
            <div
              className={`${classes.dropZone} ${dragging ? classes.dragOver : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current.click()}
            >
              {preview ? (
                <img src={preview} alt="미리보기" className={classes.previewImage} />
              ) : (
                <p className={classes.dropText}>
                  파일을 이곳에 드래그하거나 클릭해서 선택하세요. <br/><br/>
                  <BsUpload size={35}/>
                </p>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageChange(e.target.files[0])}
                ref={fileInputRef}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        </div>

        <label className={classes.label}>증상 설명</label>
        <textarea
          className={classes.textarea}
          placeholder="예: 최근 눈을 자주 깜빡이고 눈곱이 많이 낍니다."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />


        <motion.button 
          whileHover={{ scale: 1.05 }}
          type="submit" className={classes.button} disabled={loading}>
          {loading ? '진단 중...' : '진단하기'}
        </motion.button>

      </form>
      {result && isModal && (
            <DiagnosisModal isOpen={isModal} onClose={closeModal}>
              <motion.div
                className={classes.resultBox}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h3 className={classes.resultTitle}>예측 결과</h3>
                <div className={classes.resultInfo}>
                  <img src={result.imageUrl} alt="진단 이미지" className={classes.resultImage} />
                  <div className={classes.resultDetails}>
                    <p className={classes.resultDetail}>질병명 <MdKeyboardArrowRight size={25}/> {result.data.diseaseName}</p>
                    <p className={classes.resultDetail}>중증도 <MdKeyboardArrowRight size={25}/> {result.data.severityLevel}</p>
                    <p className={classes.resultDetail}>신뢰도 <MdKeyboardArrowRight size={25}/>{Math.floor(result.data.confidenceScore * 100)}%</p>
                  </div>
                </div>
                <hr/>
                <p className={classes.resultDesc}>작성하신 증상 설명입니다.</p>
                <article className={classes.markdown}>
                    {result.data.description}
                </article>
                <p className={classes.resultDesc}>진단에 대한 내용입니다.</p>
                <article className={classes.markdown}>
                    {result.data.diagnosisResult}
                </article>
                <motion.button 
                  whileHover={{ scale:1.03}}
                  className={classes.saveButton} onClick={() => saveDiagnosisHandler(result)}>
                    결과 저장하기
                </motion.button>
              </motion.div>
          </DiagnosisModal>
      )}
    </motion.div>
  );
};

export default DiagnosisEye;
