import classes from "./BookmarkPlace.module.css";
import { FaLocationDot } from "react-icons/fa6";
import { MdLocalHospital, MdLocalPharmacy, 
  MdPets,
  MdStoreMallDirectory,
  MdPlace,
  MdLocalParking, MdPhone, MdSchedule } from "react-icons/md";
import { AnimatePresence, motion } from "framer-motion";

const CATEGORY_LABEL = {
  'GROOMING': '반려동물 미용',
  'HOSPITAL': '동물병원',
  'PET_SUPPLIES': '반려동물 용품',
  'PHARMACY': '동물약국',
  'TOUR': '여행지'
};
const hhmm = (t) => (t ? t.slice(0,5) : "");

const BookmarkPlace = ({ place }) => {

    
};

export default BookmarkPlace;