import { useEffect } from "react";

import {
  startTrackingLocation,
  stopTrackingLocation,
} from "../../../utils/technicianLocation";

export default function TechnicianLocationTracker() {
  useEffect(() => {
    const start = async () => {
      await startTrackingLocation();
    };

    start();

    return () => {
      stopTrackingLocation();
    };
  }, []);

  return null;
}
