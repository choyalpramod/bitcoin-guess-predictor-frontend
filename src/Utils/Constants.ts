import {LocalStoragePlayerInfo} from "@/Utils/Types";

const LocalStoragePlayerInfoKey = "playerInfo";

export const getPlayerInfoFromLocalStorage = () => {
  const info = localStorage.getItem(LocalStoragePlayerInfoKey);
  if (!info) return null;

  try {
    return JSON.parse(info) as LocalStoragePlayerInfo;
  } catch (e) {
    return null;
  }
};

export const setPlayerInfoToLocalStorage = (info: LocalStoragePlayerInfo) => {
  localStorage.setItem(LocalStoragePlayerInfoKey, JSON.stringify(info));
};

