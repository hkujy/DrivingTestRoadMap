
export interface RouteStep {
  road: string;
  direction: string;
  lat?: number;
  lng?: number;
  isRoundabout?: boolean;
}

export interface DrivingRoute {
  routeNumber: string;
  testCentreName: string;
  steps: RouteStep[];
}

export interface FilePayload {
  mimeType: string;
  data: string;
}

export interface AppState {
  routes: DrivingRoute[];
  isProcessing: boolean;
  selectedRouteIndex: number | null;
  error: string | null;
}
