import { motion } from "framer-motion";
import classes from "./Diagnosis.module.css";
import DiagnosisEye from "./DiagnosisEye";
import eyeImage from "../../assets/eye-check.png";


const Diagnosis = () => {

  return (
    <>
      <div className={classes.pageWrapper}>
        <motion.div
          className={classes.cardContainer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div
            className={classes.card}
          >

            <div className={classes.mainContainer}>
              <div>
                <h3 className={classes.title}>안구 질환 진단</h3>
                <p className={classes.desc}>
                  반려동물의 안구 사진을 업로드하면 AI가 <br />
                  반려동물 종류에 따라 질환을 분석하고, <br/> 이에 맞는 진단 결과를 제공합니다. <br/>
                </p>
              </div>
              <img src={eyeImage} alt="Eye Diagnosis" />
            </div>
            <DiagnosisEye />
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Diagnosis;
