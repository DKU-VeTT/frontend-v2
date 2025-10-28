import React, { useEffect, useMemo, useState } from "react";
import classes from "./PlaceDetail.module.css";
import { getPlaceDetailService } from "../../api/PlaceService"
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

import {
  MdLocalPharmacy,
  MdLocalHospital,
  MdStoreMallDirectory,
  MdPlace,

  MdAccessTime,
  MdPhone,
  MdContentCopy,
  MdLocalParking,
  MdPets,
  MdExpandMore,
  MdExpandLess,
  MdDirections
} from "react-icons/md";

const naverMapURL = 'http://map.naver.com/index.nhn?';
const DAY_ORDER = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN", "HOLIDAY"];
const DAY_KR_FULL = {
  MON: "월요일",
  TUE: "화요일",
  WED: "수요일",
  THU: "목요일",
  FRI: "금요일",
  SAT: "토요일",
  SUN: "일요일",
  HOLIDAY: "공휴일",
};
const formatTime = (t) => (t ? t.slice(0, 5) : "—");

const CATEGORY_LABEL = {
  'GROOMING': '반려동물 미용',
  'HOSPITAL': '동물병원',
  'PET_SUPPLIES': '반려동물 용품',
  'PHARMACY': '동물약국',
  'TOUR': '여행지'
};

const CATEGORY_ICON = {
  "HOSPITAL": MdLocalHospital,
  "PHARMACY": MdLocalPharmacy,
  "GROOMING": MdPets,
  "PET_SUPPLIES": MdStoreMallDirectory,
  "TOUR": MdPlace,
};

const CategoryBadge = ({ category }) => {
  
  const Icon = CATEGORY_ICON[category];

  return (
    <>
        {category === "HOSPITAL" && (
            <span className={`${classes.badge} ${classes.badgeHospital} ${classes.cat}`}>
                <Icon size={14} />
                {CATEGORY_LABEL[category]}
            </span>
        )}
        {category === "PHARMACY" && (
            <span className={`${classes.badge} ${classes.badgePharmacy} ${classes.cat}`}>
                <Icon size={14} />
                {CATEGORY_LABEL[category]}
            </span>
        )}
        {category === "GROOMING" && (
            <span className={`${classes.badge} ${classes.badgeBeauty} ${classes.cat}`}>
                <Icon size={14} />
                {CATEGORY_LABEL[category]}
            </span>
        )}
        {category === "PET_SUPPLIES" && (
            <span className={`${classes.badge} ${classes.badgeSupplies} ${classes.cat}`}>
                <Icon size={14} />
                {CATEGORY_LABEL[category]}
            </span>
        )}
        {category === "TOUR" && (
            <span className={`${classes.badge} ${classes.badgeTravel} ${classes.cat}`}>
                <Icon size={14} />
                {CATEGORY_LABEL[category]}
            </span>
        )}
    </>

  );
};

const StatusBadge = ({ open }) => (
  <span className={`${classes.badge} ${open ? classes.open : classes.closed}`}>
    <MdAccessTime size={14} />
    {open ? "영업중" : "영업종료"}
  </span>
);

const PlaceDetail = ({ id, location }) => {

  const [place, setPlace] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [detailExpanded,setDetailExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlaceData = async () => {
      setLoading(true);
      setPlace(null);
      const placeResponse = await getPlaceDetailService(id);
      if (placeResponse?.success){
        setTimeout(() => {
          setLoading(false);  
          setPlace(placeResponse.data);
        },500);
      }else{
        setLoading(false);
      }
    };
    fetchPlaceData();
  }, [id]);

  const {
    addFeeInfo,
    feeInfo,
    placeName,
    address,
    phoneNumber,
    category,
    maxSizeInfo,
    parking,
    inside,
    outside,
    restrictionInfo,
    operatingHours = [],
    open,
  } = place ?? {};

  const hoursSorted = useMemo(() => {
    const byKey = Object.fromEntries(operatingHours.map((o) => [o.dayType, o]));
    return DAY_ORDER.map((d) => byKey[d]).filter(Boolean);
  }, [operatingHours]);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address || "");
      toast.success("주소를 복사하였습니다.", { position: "top-center", autoClose: 500 });
    } catch {
      toast.error("주소 복사에 실패하였습니다.\n다시 시도해주세요.", { position: "top-center", autoClose: 800 });
    }
  };

  const openNaverDirections = () => {
        if (!place) return;
        
        const startName = "현재 위치";
        const startLat = location.latitude;
        const startLng = location.longitude;

        const destName = placeName || "목적지";
        const destLat = place.latitude;
        const destLng = place.longitude;
        let url = `${naverMapURL}slng=${startLng}&slat=${startLat}&stext=${startName}&elng=${destLng}&elat=${destLat}&pathType=0&showMap=true&etext=${destName}&menu=route`;
        window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className={classes.panel}>
      {loading && (
          <div className={`${classes.item} ${classes.skel}`}>
            <div className={classes.thumb} />
            <div className={classes.body}>
              <div className={classes.line} />
              <div className={classes.lineShort} />
              <div className={classes.line} />
            </div>
          </div>
      )}
      {place && (
          <>
            <div className={classes.header}>
              <h1 className={classes.title}>{placeName}</h1>
              <div className={classes.metaRow}>
                <CategoryBadge category={category} />
                <StatusBadge open={!!open} />
              </div>
              <div className={classes.metaColumn}>
                <div className={classes.metaLine}>
                  <MdAccessTime size={14} />
                  <span>
                    {(() => {
                      const weekday =
                        operatingHours.find((o) => ["MON","TUE","WED","THU","FRI"].includes(o.dayType)) ||
                        operatingHours[0];
                      return weekday
                        ? `${formatTime(weekday.openTime)}–${formatTime(weekday.closeTime)}`
                        : "시간 정보 없음";
                    })()}
                  </span>
                </div>

                {typeof parking === "boolean" && (
                  <div className={classes.metaLine}>
                    <MdLocalParking size={14} />
                    <span>주차 {parking ? "가능" : "불가"}</span>
                  </div>
                )}

                {phoneNumber && (
                  <div className={classes.metaLine}>
                    <MdPhone size={14} />
                    <span>{phoneNumber}</span>
                  </div>
                )}

                {address && (
                  <div className={classes.metaLine}>
                    <MdPlace size={14} />
                    <span>{address}</span>
                  </div>
                )}
              </div>
            </div>
            <div className={classes.actionsRow}>
              <motion.button 
                  whileHover={{ scale : 1.05 }}
                  type="button" className={classes.actionBtn} onClick={copyAddress}>
                <MdContentCopy size={14} />
                주소 복사
              </motion.button>
              <motion.button 
                  whileHover={{ scale : 1.05 }}
                  type="button" className={classes.actionBtn} onClick={openNaverDirections}>
                <MdDirections size={16} />
                길찾기
              </motion.button>
            </div>
            <div className={classes.section}>
              <button
                type="button"
                className={classes.collapseBtn}
                onClick={() => setDetailExpanded((v) => !v)}
                aria-expanded={expanded}
              >
                <span>상세 정보</span>
                {detailExpanded ? <MdExpandLess size={16} /> : <MdExpandMore size={16} />}
              </button>
              <AnimatePresence initial={false}>
                {detailExpanded && (
                  <motion.div
                    key="details"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                    className={classes.hoursWrapper}
                  >
                      <ul className={classes.stack}>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>요금 정보</span>
                            <span className={classes.detailText}>{feeInfo?.trim() || "정보 없음"}</span>
                          </li>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>추가 요금 정보</span>
                            <span className={classes.detailText}>{addFeeInfo?.trim() || "정보 없음"}</span>
                          </li>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>제한 크기</span>
                            <span className={classes.detailText}>{maxSizeInfo?.trim() || "정보 없음"}</span>
                          </li>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>추가 제한 사항</span>
                            <span className={classes.detailText}>{restrictionInfo?.trim() || "정보 없음"}</span>
                          </li>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>실내 동반</span>
                            <span className={classes.detailText}>
                              <span className={`${classes.tag} ${inside ? classes.tagAllowed : classes.tagNotAllowed}`}>
                                {inside ? "가능" : "불가능"}
                              </span>
                            </span>
                          </li>
                          <li className={classes.detailInfo}>
                            <span className={classes.detailLabel}>실외 동반</span>
                            <span className={classes.detailText}>
                              <span className={`${classes.tag} ${outside ? classes.tagAllowed : classes.tagNotAllowed}`}>
                                {outside ? "가능" : "불가능"}
                              </span>
                            </span>
                          </li>
                      </ul>
                  </motion.div>
                )}
              </AnimatePresence>
          </div>
            <div className={classes.section}>
              <button
                type="button"
                className={classes.collapseBtn}
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
              >
                <span>운영시간</span>
                {expanded ? <MdExpandLess size={16} /> : <MdExpandMore size={16} />}
              </button>
              
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    key="hours"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                    className={classes.hoursWrapper}
                  >
                    <ul className={classes.hoursList}>
                      {hoursSorted.map((h) => (
                        <li key={h.dayType} className={classes.hoursItem}>
                          <span className={classes.dayLabel}>{DAY_KR_FULL[h.dayType]}</span>
                          <span className={classes.timeLabel}>
                            {h.open ? `${formatTime(h.openTime)}–${formatTime(h.closeTime)}` : "휴무"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
      )}
    </section>
  );
};

export default PlaceDetail;