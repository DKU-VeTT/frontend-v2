import classes from "./MyDiagnosis.module.css";
import { useMemo } from "react";
import { motion } from "framer-motion";
import DiagnosisModal from "./DiagnosisModal";
import { useState } from "react";
import { MdKeyboardArrowRight } from "react-icons/md";

const TYPE_KR = { SKIN: "피부 진단", EYE: "안구 진단" };
const SEVERITY_KR = {
  VERY_HIGH: "매우 높음",
  HIGH: "높음",
  NORMAL: "보통",
  LOW: "낮음",
  VERY_LOW: "매우 낮음"
};

const itemVariants = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
};

const MyDiagnosis = ({ it, onDelete }) => {

    const [isModal,setIsModal] = useState(false);

    const onSelect = () => {
        setIsModal(true);
    };

    const severityClass = (level) =>
        ({
        VERY_HIGH: classes.sevVeryHigh,
        HIGH: classes.sevHigh,
        NORMAL: classes.sevNormal,
        LOW: classes.sevLow,
        VERY_LOW: classes.sevVeryLow,
        }[level] ?? classes.sevNormal
    );

    const typeText = TYPE_KR[it.diagnosisType] ?? it.diagnosisType;
    const sevText = SEVERITY_KR[it.severityLevel] ?? it.severityLevel;
    const confidence = useMemo(
        () => (typeof it.confidenceScore === "number" ? Math.round(it.confidenceScore * 100) : null),
        [it.confidenceScore]
    );

    return (
        <>
            {isModal && (
                <DiagnosisModal isOpen={isModal} onClose={() => setIsModal(false)}>
                    <motion.div
                        className={classes.resultBox}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <h3 className={classes.resultTitle}>진단 결과</h3>
                        <div className={classes.resultInfo}>
                        <img src={it.originalImageUrl} alt="원본 이미지" className={classes.resultImage} />
                        <div className={classes.resultDetails}>
                            <p className={classes.resultDetail}>질병명 <MdKeyboardArrowRight size={25}/> {it.diseaseName}</p>
                            <p className={classes.resultDetail}>중증도 <MdKeyboardArrowRight size={25}/> {SEVERITY_KR[it.severityLevel]}</p>
                            <p className={classes.resultDetail}>신뢰도 <MdKeyboardArrowRight size={25}/>{Math.floor(it.confidenceScore * 100)}%</p>
                        </div>
                        </div>
                        <hr/>
                        <p className={classes.resultDesc}>작성하신 증상 설명입니다.</p>
                        <article className={classes.markdown}>
                            {it.description}
                        </article>
                         <p className={classes.resultDesc}>진단에 대한 내용입니다.</p>
                        <article className={classes.markdown}>
                            {it.diagnosisResult}
                        </article>
                    </motion.div>
                </DiagnosisModal>
            )}
            <motion.div
                className={classes.card}
                variants={itemVariants}
                initial="initial"
                animate="animate"
                whileHover="whileHover"
                whileTap="whileTap"
            >
                <div className={classes.thumb}>
                    <img src={it.originalImageUrl} alt="원본 이미지" loading="lazy" />
                    <span className={classes.thumbLabel}>원본</span>
                </div>

                <div className={classes.meta}>
                    <div className={classes.rowTop}>
                    <span className={classes.type}>{typeText}</span>
                    <span className={`${classes.severity} ${severityClass(it.severityLevel)}`}>{sevText}</span>
                    </div>

                    <div className={classes.title} title={it.diseaseName}>
                        {it.diseaseName}
                    </div>

                    <div className={classes.rowBottom}>
                        <span className={classes.conf}>진단일 : {it.time.split('T')[0]}</span> <br/>
                        {confidence !== null && <span className={classes.conf}>신뢰도 : {confidence}%</span>} 
                    </div>

                    <div className={classes.actions}>
                    <button
                        type="button"
                        className={`${classes.btn} ${classes.btnDanger}`}
                        onClick={(e) => { e.stopPropagation(); onDelete(it.id); }}
                    >
                        삭제
                    </button>
                    <button
                        type="button"
                        className={`${classes.btn} ${classes.btnPrimary}`}
                        onClick={(e) => { e.stopPropagation(); onSelect(); }}
                    >
                        상세 보기
                    </button>
                    </div>
                </div>
            </motion.div>
        </>
    );
};

export default MyDiagnosis;
