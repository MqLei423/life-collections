export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  collectionId: string;
  collectionName: string;
  groupId: string | null;
}