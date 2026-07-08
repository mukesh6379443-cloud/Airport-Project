import { useEffect, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import useAirportLookup from "./airport-lookup.hook";
import useDebounce from "./UseDebounce";
import type { Airport } from "../types";
import airportImage from "../assets/Airport_Image.jpg";

function AirportAutocomplete() {
  const [inputValue, setInputValue] = useState("");
  const [results, setResults] = useState<Airport[]>([]);
  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showDropdown, setShowDropdown] = useState(false);

  const { searchAirports } = useAirportLookup();
  const debouncedValue = useDebounce(inputValue, 300);

  const hasSearchText = debouncedValue.trim() !== "";

  useEffect(() => {
    if (!hasSearchText) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setResults(searchAirports(debouncedValue));
    setActiveIndex(-1);
  }, [debouncedValue, hasSearchText, searchAirports]);

  const closeDropdown = () => {
    setShowDropdown(false);
    setActiveIndex(-1);
  };

  const selectAirport = (airport: Airport) => {
    setInputValue(airport.code);
    setSelectedAirport(airport);
    setResults([]);
    closeDropdown();
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setSelectedAirport(null);
    setShowDropdown(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      closeDropdown();
      return;
    }

    if (!showDropdown || results.length === 0) {
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((current) =>
          current < results.length - 1 ? current + 1 : current
        );
        break;

      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((current) => (current > 0 ? current - 1 : 0));
        break;

      case "Enter":
        if (activeIndex >= 0) {
          e.preventDefault();
          selectAirport(results[activeIndex]);
        }
        break;

      default:
        break;
    }
  };

  return (
    <main className="airport-page">
      <img
        className="airport-bg"
        src={airportImage}
        alt=""
        aria-hidden="true"
      />

      <section className="search-page">
        <div className="search-header">
          <h1>Airport Search</h1>
          <p>Type an airport code or city name</p>
        </div>

        <div className="airport-search">
          <label htmlFor="airport-input">From</label>

          <input
            id="airport-input"
            type="text"
            value={inputValue}
            placeholder="Search by city or IATA code"
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />

          {showDropdown && (
            <div
              className="dropdown"
              onMouseLeave={() => setActiveIndex(-1)}
            >
              {hasSearchText && results.length === 0 && (
                <div className="dropdown-item no-result">
                  No airports match
                </div>
              )}

              {results.map((airport, index) => (
                <button
                  key={airport.code}
                  type="button"
                  className={`dropdown-item ${
                    activeIndex === index ? "active" : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectAirport(airport)}
                >
                  <span className="airport-line">
                    <strong>{airport.code}</strong>
                    <span>{airport.city}</span>
                    <span className="country">{airport.country}</span>
                  </span>

                  <small>{airport.name}</small>
                </button>
              ))}
            </div>
          )}

          {selectedAirport && (
            <pre>{JSON.stringify(selectedAirport, null, 2)}</pre>
          )}
        </div>
      </section>
    </main>
  );
}

export default AirportAutocomplete;