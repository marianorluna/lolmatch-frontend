import { useState, useCallback } from "react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Loader2 } from "lucide-react";
import { SummonerCard } from "./SummonerCard";
import { AlertModal } from "./AlertModal";
import { Card } from "./ui/card";

const REGION_OPTIONS = [
  { value: "EUW", label: "EU West" },
  { value: "EUNE", label: "EU Nordic & East" },
  { value: "NA", label: "North America" },
  { value: "BR", label: "Brazil" },
  { value: "LAS", label: "Latin America South" },
  { value: "LAN", label: "Latin America North" },
  { value: "KR", label: "Korea" },
  { value: "JP", label: "Japan" },
  { value: "OCE", label: "Oceania" },
  { value: "RU", label: "Russia" },
  { value: "TR", label: "Turkey" },
];

//formulario para buscar jugadores por Riot ID
export function SummonerSearch() {
  const [gameName, setGameName] = useState("");
  const [tagLine, setTagLine] = useState("");
  const [region, setRegion] = useState("EUW");
  const [searchParams, setSearchParams] = useState(null);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDisabled = gameName.trim() === "" || tagLine.trim() === "";
  const hasActiveSearch = searchParams != null;

  const handleSearch = () => {
    if (isDisabled) return;

    setLoading(true);
    setSearchParams({
      gameName: gameName.trim(),
      tagLine: tagLine.trim(),
      region,
    });
    setShowError(false);
    setLoading(false);
  };

  const handleClear = useCallback(() => {
    setGameName("");
    setTagLine("");
    setSearchParams(null);
    setShowError(false);
  }, []);

  const handleError = useCallback(() => {
    setShowError(true);
    setGameName("");
    setTagLine("");
    setSearchParams(null);
  }, []);

  return (
    <div className="w-full py-2 md:py-4">
      <Card>
        <div className="max-w-md mx-auto p-4 space-y-6">
          {/* Encabezado: título arriba; botones 50% / 50% del ancho disponible */}
          <div className="space-y-3 w-full">
            <span className="block text-sm font-medium">SEARCH BY RIOT ID</span>
            <div className="grid grid-cols-2 gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                className="w-full min-w-0"
                onClick={handleClear}
                disabled={!hasActiveSearch}
              >
                Limpiar búsqueda
              </Button>
              <Button
                type="button"
                className="w-full min-w-0"
                onClick={handleSearch}
                disabled={isDisabled || loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  "Summoner Search"
                )}
              </Button>
            </div>
          </div>

          {/* Inputs */}
          <div className="flex flex-col gap-2 w-full sm:flex-row sm:flex-wrap">
            <Input
              placeholder="Game Name"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              className="w-full sm:flex-1 min-w-0 bg-white text-black border border-gray-300 rounded-md"
            />
            <Input
              placeholder="#Tag Line"
              value={tagLine}
              onChange={(e) => setTagLine(e.target.value)}
              className="w-full sm:flex-1 min-w-0 bg-white text-black border border-gray-300 rounded-md"
            />
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Región del jugador"
              className="w-full sm:w-auto sm:min-w-[10rem] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black"
            >
              {REGION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* SummonerCard - gestiona todos los estados (default, loading, error, success) */}
          <SummonerCard
            gameName={searchParams?.gameName}
            tagLine={searchParams?.tagLine}
            region={searchParams?.region ?? "EUW"}
            onError={handleError}
          />

          {/* Error Modal - se muestra cuando no se encuentra el summoner */}
          <AlertModal
            open={showError}
            onClose={() => setShowError(false)}
            title="Summoner not found"
            message="Verify that the Riot ID is correct. Make sure to use the correct region."
            variant="error"
            actions={[
              {
                label: "Close",
                onClick: () => setShowError(false),
                variant: "outline",
              },
            ]}
          />
        </div>
      </Card>
    </div>
  );
}
