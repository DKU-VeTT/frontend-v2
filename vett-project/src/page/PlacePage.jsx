import React, { useState } from 'react';
import { IoIosArrowBack } from "react-icons/io";
import { motion, AnimatePresence } from 'framer-motion';
import { useGeoLocation } from "../hooks/useGeoLocation";
import classes from './PlacePage.module.css';

import Footer from '../components/LayoutComponents/Footer';
import KeywordForm from '../components/PlacePageComponents/KeywordForm';
import FilterForm from '../components/PlacePageComponents/FilterForm';
import KakaoMap from '../components/PlacePageComponents/maps/KakaoMap';
import SettingBar from '../components/PlacePageComponents/SettingBar';
import PlaceContentList from '../components/PlacePageComponents/PlaceContentList';
import PlaceDetail from '../components/PlacePageComponents/PlaceDetail';
import { FaStar, FaRegStar  } from "react-icons/fa";
import { isBookmarkService, saveBookmarkService, deleteBookmarkService } from '../api/PlaceService';
import { toast } from 'react-toastify';
import BookmarkList from '../components/PlacePageComponents/bookmark/BookmarkList';

const geolocationOptions = {
    enableHighAccuracy: true,
    timeout: 1000 * 10,
    maximumAge: 1000 * 3600 * 24,
}

const PlacePage = () => {
   
  const [mode, setMode] = useState("place");
  const [subType, setSubType] = useState('dist');
  const [signal, setSignal] = useState(false);

  const { location } = useGeoLocation(geolocationOptions);
  
  const [mapLocation, setMapLocation] = useState({});
  const [placeId,setPlaceId] = useState({});
  const [title,setTitle] = useState('');
  const [isVisible,setIsVisible] = useState(false);
  const [bookmark, setBookmark] = useState(true);

  const panelVariants = { hidden:{opacity:0, y:6}, show:{opacity:1, y:0} };

  const handleVisible = () => {
    setIsVisible(false);
  };

  const handleMode = (mode) => {
     setMode(mode);
     setSubType('dist');
  };

  const handleToggleBookmark = async () => {
      let bookmarkResponse;
      if (!bookmark){
          bookmarkResponse = await saveBookmarkService(placeId);
          const bid = await isBookmarkService(placeId);
          setBookmark(bid.data);
      }else{
          bookmarkResponse = await deleteBookmarkService(bookmark);
          setBookmark(null);
      }
      toast.success(bookmarkResponse.message, {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
      });
      setSignal(!signal);
  }
  const setDetailContents = async (content) => {
      const id = content.id;
      const title = content.placeName || content.name;
      const boormakrResponse = await isBookmarkService(id);
      setBookmark(boormakrResponse.data);
      setPlaceId(id);
      setTitle(title);
      setMapLocation({ latitude : content.latitude, longitude : content.longitude });
      setIsVisible(true);
  };

  const handleSubTypeChange = (type) => {
    setSubType(type);
  };

  return (
    <>
      <main className={classes.mainContainer}>
        <div className={classes.sectionContainer}>
          <div className={classes.modeContainer}>
              <SettingBar
                mode={mode}
                onChangeMode={handleMode}
              />
          </div>
          <AnimatePresence mode="wait">
              {mode === "place" && (
                <motion.div key="place" variants={panelVariants} initial="hidden" animate="show" exit="hidden">
                  <KeywordForm onDetail={setDetailContents} onSelect={setDetailContents}/>
                  <div className={classes.subTypeSelector}>
                    <span className={`${classes.subType} ${subType === "dist" ? classes.activeSubType : ""}`}
                      onClick={() => handleSubTypeChange("dist")}>  거리순  </span>
                    <span className={`${classes.subType} ${subType === "filter" ? classes.activeSubType : ""}`}
                      onClick={() => handleSubTypeChange("filter")}>  분류 검색 </span>
                    <span
                      className={`${classes.subType} ${subType === "openHos" ? classes.activeSubType : ""}`}
                      onClick={() => handleSubTypeChange("openHos")}>
                        진료중 병원
                    </span>
                    <span
                      className={`${classes.subType} ${subType === "openPhar" ? classes.activeSubType : ""}`}
                      onClick={() => handleSubTypeChange("openPhar")}>
                        영업중 약국
                    </span>
                  </div>
                  {subType !== "filter" && <PlaceContentList type={subType} onSelect={setDetailContents} location={location}/>}
                  {subType === "filter" && <FilterForm onSelect={setDetailContents}/>}
                </motion.div>
              )}  
          </AnimatePresence>
          <AnimatePresence mode="wait">
              {mode === "bookmark" && (
                <motion.div key="bookmark" variants={panelVariants} initial="hidden" animate="show" exit="hidden">
                  <KeywordForm onDetail={setDetailContents} onSelect={setDetailContents}/>
                  <BookmarkList onSelect={setDetailContents} location={location} signal={signal}/> 
                </motion.div>
              )}  
          </AnimatePresence>
        </div>
        <div className={classes.mapContainer}>
          <AnimatePresence mode="wait">
            {isVisible && (
              <motion.div key="detail" variants={panelVariants} initial="hidden" animate="show" exit="hidden" className={classes.modalContainer}>
                  <header className={classes.modalHeader}>
                    <div className={classes.exitIcon}>  
                        <IoIosArrowBack size={20} onClick={handleVisible}/>
                    </div>
                    <p className={classes.headerText}>{title}</p>
                    <button
                      className={`${classes.starButton} ${bookmark ? classes.starActive : ""}`}
                      onClick={handleToggleBookmark}
                    >
                      {bookmark ? <FaStar size={18} /> : <FaRegStar size={18} />}
                    </button>
                  </header>
                  {placeId && <PlaceDetail location={location} id={placeId}/>}
              </motion.div>
            )}
          </AnimatePresence>
          <KakaoMap location={mapLocation} onSelect={setDetailContents} id={placeId}/>
        </div>
      </main>
      <Footer/>
    </>
  );
};

export default PlacePage;
