import { useCallback, useEffect, useState } from "react";
import type { Airport } from "../types";

function matchesAirport(airport: Airport, searchTerm: string) {
  return (
    airport.code.toLowerCase().includes(searchTerm) ||
    airport.city.toLowerCase().includes(searchTerm)
  );
}

function useAirportLookup() {
  const [airports, setAirports] = useState<Airport[]>([]);

  useEffect(() => {
    async function loadAirports() {
      try {
        const response = await fetch("/airports.json");

        if (!response.ok) {
          throw new Error("Unable to load airport data");
        }

        const data: Airport[] = await response.json();
        setAirports(data);
      } catch (error) {
        console.error("Failed to load airports:", error);
      }
    }

    loadAirports();
  }, []);

  const searchAirports = useCallback(
    (term: string) => {
      const value = term.trim().toLowerCase();

      if (!value) {
        return [];
      }

      return airports
        .filter((airport) => matchesAirport(airport, value))
        .slice(0, 5);
    },
    [airports]
  );

  return { searchAirports };
}

export default useAirportLookup;