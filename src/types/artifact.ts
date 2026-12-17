export interface OriginLocation {
  site: string;
  region: string;
  lat: number;
  lng: number;
}

export interface CurrentLocation {
  museum: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export interface DeepDive {
  material: string;
  dimensions: string;
  yearLeftEgypt: string;
  departureContext: string;
  repatriationStatus: string;
}

export interface Artifact {
  id: string;
  name: string;
  era: string;
  shortStory: string;
  imageUrl: string;
  origin: OriginLocation;
  currentLocation: CurrentLocation;
  deepDive: DeepDive;
}

export interface CameraPointOfView {
  lat: number;
  lng: number;
  altitude: number;
}

export interface JourneyArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  label: string;
}