// hooks/useLocation.js
import { useState, useEffect } from 'react';
import { subscribe, getLocation } from '../services/locationService';

export default function useLocation() {
  const [loc, setLoc] = useState(getLocation());
  useEffect(() => subscribe(setLoc), []);
  return loc;
}