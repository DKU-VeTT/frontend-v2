import classes from "./AIPage.module.css";
import Header from "../components/LayoutComponents/Header";
import Footer from "../components/LayoutComponents/Footer";
import AIChatList from "../components/AIPageComponents/AIChatList";
import Diagnosis from "../components/AIPageComponents/Diagnosis";
import { motion } from "framer-motion";
import { useState } from "react";
import MyDiagnosisList from "../components/AIPageComponents/MyDiagnosisList";

const AIPage = () => {

    const [diagnosisType,diagnosisTypeChangeHandler] = useState(2);

    return (
        <div>
            <Header/>
            <div className={classes.wrapper}>
                <div className={classes.diagnosisWapper}>
                    <h2 className={classes.title}> 반려동물 질병 AI 진단</h2>
                    <p className={classes.description}>
                        AI Hub 데이터를 기반으로 반려동물의 안구 사진을 분석해 <br/>
                        다양한 질환 여부를 예측하고, 증상에 대한 상세한 정보를 제공합니다. <br/>
                        원하시는 항목을 클릭하신 후 진단을 받아보세요. <br/>
                    </p>
                     <div className={classes.buttonContainer}>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            className={`${classes.button} ${diagnosisType===2 ? classes.active : ""}`}
                            onClick={() => diagnosisTypeChangeHandler(2)}
                        >
                            AI 진단 받기
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.03 }}
                            className={`${classes.button} ${diagnosisType===1 ? classes.active : ""}`}
                            onClick={() => diagnosisTypeChangeHandler(1)}
                        >
                            나의 진단 목록
                        </motion.button>
                     </div>
                    {diagnosisType == 1 && <MyDiagnosisList/>}
                    {diagnosisType == 2 && <Diagnosis/>}
                </div>
                <div className={classes.AIWrapper}>
                    <h2 className={classes.title}>반려동물 건강 상담</h2>
                    <p className={classes.description}>
                        반려동물의 건강과 케어에 대해 무엇이든 물어보세요. <br/>
                        답변은 공공 정책과 가이드라인을 바탕으로 제공합니다. <br/>
                        대화는 자동 저장되며, 좌측에서 제목을 바꾸거나 새 채팅을 만들 수 있어요.
                    </p>
                    <AIChatList/>
                </div>
            </div>
            <Footer/>
        </div>
    );
}

export default AIPage;