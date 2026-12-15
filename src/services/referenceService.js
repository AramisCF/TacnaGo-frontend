import {dataMode,request} from "./apiClient.js";
import {categories,places} from "./geography.js";
export async function getCategories(){
  return dataMode==="mock"?categories:(await request("/categories")).map(row=>row.name);
}
export async function getPlaces(){
  return dataMode==="mock"?places:request("/pois");
}
