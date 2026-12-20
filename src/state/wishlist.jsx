import { createContext, useContext, useEffect, useMemo, useState } from "react";
const WishlistContext=createContext(null);
export const useWishlist=()=>useContext(WishlistContext);
export function WishlistProvider({children}) {
  const [ids,setIds]=useState(()=>{try{const v=JSON.parse(window.localStorage.getItem("aurae-wishlist")||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[]}catch{return []}});
  useEffect(()=>{try{window.localStorage.setItem("aurae-wishlist",JSON.stringify(ids))}catch{}},[ids]);
  const value=useMemo(()=>({ids,has:id=>ids.includes(id),toggle:id=>setIds(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}),[ids]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
