import { getBookmarkService } from "../../../api/PlaceService";
import { useEffect, useState } from "react";
import classes from "./BookmarkList.module.css";
import { FaLocationDot } from "react-icons/fa6";
import { MdLocalHospital, MdLocalPharmacy, 
  MdPets,
  MdStoreMallDirectory,
  MdPlace,
  MdLocalParking, MdPhone } from "react-icons/md";
import { getRouteInfoService } from "../../../api/PlaceService";
import { MdRoute, MdAccessTime, MdLocalAtm, MdToll  } from "react-icons/md";

const CATEGORY_LABEL = {
  'GROOMING': '반려동물 미용',
  'HOSPITAL': '동물병원',
  'PET_SUPPLIES': '반려동물 용품',
  'PHARMACY': '동물약국',
  'TOUR': '여행지'
};

const formatMinutes = (min) => {
  if (min == null) return "-";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}시간 ${m}분` : `${m}분`;
};

const currency = (n) => (n == null ? "-" : n.toLocaleString() + "원");

const BookmarkList = ({ location, onSelect, signal }) => {

    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(false);
    const latitude = location.latitude;
    const longitude = location.longitude;

    const fetchBookmarkList = async () => {
        setLoading(true);
        const lists = await getBookmarkService();
        const listData = lists.data;

        const routeInfos = await Promise.all(
            listData.map(async (item) => {
                const placeResponse = item.placeResponse;
                const route = await getRouteInfoService(latitude,longitude,placeResponse.latitude,placeResponse.longitude);
                    return {
                        ...item,
                        routeInfo: route.data,
                    };
                })
        );
        setBookmarks(routeInfos);
        setLoading(false);
    };

    useEffect(() => {
        fetchBookmarkList();
    },[signal])

    return (
        <div className={classes.list}>
        {loading && (
            <div className={classes.list}>
                {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`${classes.item} ${classes.skel}`}>
                    <div className={classes.body}>
                    <div className={classes.line} />
                    <div className={classes.lineShort} />
                    <div className={classes.line} />
                    </div>
                </div>
                ))}
            </div>
        )}
        {bookmarks.length === 0 && (
            <div className={classes.empty}>즐겨찾기 내역이 존재하지 않습니다.</div>
        )}
        {bookmarks.map((e) => {
            
            const p = e.placeResponse;
            const title = p.placeName || "이름 없음";
            const cat = CATEGORY_LABEL[p.category] || "시설";
           
            return (
            <div
                key={p.id}
                className={classes.item}
                onClick={() => onSelect?.(p)}
                role="button"
                tabIndex={0}
            >
                <div className={classes.body}>
                <div className={classes.header}>
                    <div className={classes.title} title={title}>{title}</div>
                    <div className={classes.badges}>
                    {p.category === "HOSPITAL" && (
                        <span className={`${classes.badge} ${classes.badgeHospital}`}>
                            <MdLocalHospital size={14}/> {cat}
                        </span>
                    )}
                    {p.category === "PHARMACY" && (
                        <span className={`${classes.badge} ${classes.badgePharmacy}`}>
                            <MdLocalPharmacy size={14}/> {cat}
                        </span>
                    )}
                    {p.category === "PET_SUPPLIES" && (
                        <span className={`${classes.badge} ${classes.badgeSupplies}`}>
                            <MdStoreMallDirectory size={14}/> {cat}
                        </span>
                    )}
                    {p.category === "TOUR" && (
                        <span className={`${classes.badge} ${classes.badgeTravel}`}>
                            <MdPlace size={14}/> {cat}
                        </span>
                    )}
                    {p.category === "GROOMING" && (
                        <span className={`${classes.badge} ${classes.badgeBeauty}`}>
                            <MdPets size={14}/> {cat}
                        </span>
                    )}
                    </div>
                </div>
                <div className={classes.metaRow}>
                    {typeof p.parking === "boolean" && (
                    <span className={classes.meta}><MdLocalParking /> {p.parking ? "주차 가능" : "주차 불가"}</span>
                    )}
                    {p.phoneNumber && (
                    <span className={classes.meta}><MdPhone /> {p.phoneNumber}</span>
                    )}
                </div>

                {p.address && (
                    <div className={classes.addr} title={p.address}>
                    <FaLocationDot /> {p.address}
                    </div>
                )}
                {e.routeInfo && (
                    <div className={classes.routeCard}>
                        <div className={classes.routeHeader}>
                        <span className={classes.badgePrimary}>
                            <MdRoute /> {e.routeInfo.distance}
                        </span>
                        <span className={classes.badgeMuted}>
                            <MdAccessTime /> {formatMinutes(e.routeInfo.time)}
                        </span>
                        </div>

                        <div className={classes.routeBody}>
                            <div className={classes.metaItem}>
                                <div className={classes.metaTitle}>
                                    <MdToll className={classes.metaIcon} />
                                    <span className={classes.metaLabel}>통행료</span>
                                </div>
                                <span className={classes.metaValue}>{currency(e.routeInfo.tollFare)}</span>
                            </div>
                            <div className={classes.metaItem}>
                                <div className={classes.metaTitle}>
                                    <MdLocalAtm className={classes.metaIcon} />
                                    <span className={classes.metaLabel}>택시 요금</span>
                                </div>
                                <span className={classes.metaValue}>{currency(e.routeInfo.taxiFare)}</span>
                            </div>
                        </div>
                    </div>
                )}
                </div>
            </div>
            );
        })}
        </div>
    );

};

export default BookmarkList;