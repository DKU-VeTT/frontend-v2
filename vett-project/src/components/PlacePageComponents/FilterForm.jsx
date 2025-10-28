import React, { useState,useMemo } from 'react';
import { getPlacesByFilterService } from '../../api/PlaceService';
import { motion,AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import classes from './FilterForm.module.css';
import NiceSelect from '../LayoutComponents/NiceSelect';
import { RiResetLeftLine } from "react-icons/ri";
import PlaceContentList from './PlaceContentList';

const FilterForm = ({ onSelect }) => {

  const [category,setCategory] = useState(null);
  const [region,setRegion] = useState(null);
  const [showResults,setShowResults] = useState(false);
  const [loading,setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const [formData, setFormData] = useState({
    isParking: false,
    isOpen : false,
    isInside: false,
    isOutside: false,
  });

  const categoryOptions = useMemo(() => {
    const entries = [
      ["동물병원","HOSPITAL"],
      ["반려동물용품","PET_SUPPLIES"],
      ["여행지" ,"TOUR"],
      ["반려동물미용" , "GROOMING"],
      [ "동물약국" ,"PHARMACY"],
    ];
    return entries.map(([label, value]) => ({ label, value }));
  }, []);

  const regionOptions = useMemo(() => {
    const entries = [
      ["경기도","경기도"],
      ["서울특별시","서울특별시"],
      ["인천광역시" ,"인천광역시"],
      ["대구광역시","대구광역시"],
      ["세종특별자치시","세종특별자치시"],
      ["강원특별자치도","강원특별자치도"],
      ["부산광역시","부산광역시"],
      ["광주광역시","광주광역시"],
      ["경상북도","경상북도"],["전북특별자치도","전북특별자치도"],["전라남도","전라남도"],
      ["경상남도","경상남도"],["대전광역시","대전광역시"],["충청북도","충청북도"],["제주특별자치도","제주특별자치도"],["충청남도","충청남도"],
      ["울산광역시","울산광역시"],["강원도","강원도"],["전라북도","전라북도"]
      
    ];
    return entries.map(([label, value]) => ({ label, value }));
  },[]);

  const resetFilter = () => {
    setShowResults(false);
    setResults([]);
    setCategory(null);
    setRegion(null);
    setFormData({
      isParking: false,
      isOpen : false,
      isInside: false,
      isOutside: false,
    });
  };

  const handleToggle = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();
    if (!category){
        toast.warn('카테고리를 선택해주세요.', {
            position: "top-center",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
        setLoading(false);
        return;
    }
    const response = await getPlacesByFilterService(category,region,
        formData.isParking,formData.isOpen, formData.isInside,formData.isOutside);
    setFormData({
      isParking: false,
      isOpen : false,
      isInside: false,
      isOutside: false,
    });
    setCategory(null);
    setRegion(null);
    setLoading(false);
    setResults(response.data);
    setShowResults(true);
  };

  const container = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } },
    exit: { opacity: 0, y: -10 },
  };
  const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

  return (
    <div className={classes.panelRoot}>
      <AnimatePresence mode="wait">
        {!showResults && (
          <motion.form
            key="filter"
            className={classes.form}
            onSubmit={handleSubmit}
            initial="hidden"
            animate="show"
            exit="exit"
            variants={container}
          >
            <motion.div className={classes.field} variants={item}>
              <label className={classes.label}>카테고리</label>
              <div className={classes.selectWrap}>
                 <NiceSelect
                  options={categoryOptions}
                  value={category}
                  onChange={setCategory}
                  placeholder="카테고리를 선택해주세요."
                />
              </div>
            </motion.div>
            <motion.div className={classes.field} variants={item}>
              <label className={classes.label}>지역 선택</label>
              <div className={classes.selectWrap}>
                 <NiceSelect
                      options={regionOptions}
                      value={region}
                      onChange={setRegion}
                      placeholder="지역을 선택해주세요."
                  />
              </div>
            </motion.div>
            <motion.div className={classes.toggleGroup} variants={item}>
              <label className={classes.toggleLabel}>
                  <span>실외 동반 유무</span>
                  <input 
                    type="checkbox" 
                    name="isOutside" 
                    checked={formData.isOutside} 
                    onChange={handleToggle} 
                    className={classes.toggleSwitch}
                  />
                </label>
              <label className={classes.toggleLabel}>
                <span>실내 동반 유무</span>
                <input 
                  type="checkbox" 
                  name="isInside" 
                  checked={formData.isInside} 
                  onChange={handleToggle} 
                  className={classes.toggleSwitch}
                />
              </label>
            </motion.div>
            <motion.div className={classes.toggleGroup} variants={item}>
                <label className={classes.toggleLabel}>
                  <span>주차 가능 유무</span>
                  <input 
                    type="checkbox" 
                    name="isParking" 
                    checked={formData.isParking} 
                    onChange={handleToggle} 
                    className={classes.toggleSwitch}
                  />
                </label>
                <label className={classes.toggleLabel}>
                  <span>현재 운영 유무</span>
                  <input 
                    type="checkbox" 
                    name="isOpen" 
                    checked={formData.isOpen} 
                    onChange={handleToggle} 
                    className={classes.toggleSwitch}
                  />
                </label>
            </motion.div>
            {!loading && (
              <motion.div className={classes.actions} variants={item}>
                <motion.button
                  type="submit"
                  className={classes.submit}
                  whileHover={{ scale : 1.03 }}
                >
                  검색하기
                </motion.button>
              </motion.div>
            )}
            {loading && (
                <motion.div className={classes.actions} variants={item}>
                <motion.button
                  disabled={true}
                  className={classes.submit}
                  whileHover={{ scale : 1.03 }}
                >
                  검색중...
                </motion.button>
              </motion.div>
            )}
          </motion.form>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {showResults && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <div className={classes.resultsHeader}>
              <div className={classes.resultCount}>
                총 {results.length.toLocaleString()}건
              </div>
              <button
                className={classes.backBtn}
                onClick={resetFilter}
              >
                 <span>다시 분류하기</span> <RiResetLeftLine/>
              </button>
            </div>
            <PlaceContentList filterPlaces={results} onSelect={onSelect} type="filter"/>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FilterForm;