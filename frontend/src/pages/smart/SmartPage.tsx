// Lưu lựa chọn của người dùng và điều phối trang gợi ý quán.
import { useState } from "react";
import feast from "../../assets/smart-discovery-feast.webp";
import Icon from "../../components/Icon";
import type { PlaceItem } from "../../lib/models";
import { defaultFilters, filterPlaces } from "../../lib/places";
import { normalizeCityName } from "../../lib/vietnam-address";
import Preferences from "./components/Preferences";
import RecommendationResults from "./components/RecommendationResults";
import {
  budgets,
  foods,
  placeArea,
  priorities,
  purposes,
  rankRecommendations,
} from "./recommendations";
import "./SmartPage.css";

export default function SmartPage({
  places,
  onDetail,
  onMap,
}: {
  places: PlaceItem[];
  onDetail: (id: number) => void;
  onMap: (id: number) => void;
}) {
  const [city, setCity] = useState(defaultFilters.city);
  const [area, setArea] = useState(defaultFilters.area);
  const [budget, setBudget] = useState(1);
  const [selectedFoods, setSelectedFoods] = useState<number[]>([]);
  const [purpose, setPurpose] = useState(-1);
  const [priority, setPriority] = useState(0);
  const [result, setResult] = useState<{ ids: number[]; criteria: string[] } | null>(null);
  const cityNames = new Map<string, string>();
  for (const place of places) {
    const name = place.location.split(",").at(-1)?.trim();
    if (name) cityNames.set(normalizeCityName(name), name);
  }
  const cities = [...cityNames.values()].sort((a, b) => a.localeCompare(b, "vi"));
  const matchesCity = filterPlaces(places, { ...defaultFilters, city });
  const areas = [...new Set(matchesCity.map(placeArea).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "vi"),
  );
  const byId = new Map(places.map((place) => [place.id, place]));
  const results = result?.ids.flatMap((id) => byId.get(id) ?? []);

  // Lọc theo khu vực, xếp hạng theo tiêu chí và giữ tối đa 5 kết quả.
  function findRecommendations() {
    const candidates =
      area === defaultFilters.area
        ? matchesCity
        : matchesCity.filter((place) => placeArea(place) === area);
    setResult({
      ids: rankRecommendations(candidates, {
        ...budgets[budget],
        foods: selectedFoods,
        purpose: purposes[purpose]?.terms ?? "",
        priority: priorities[priority].id,
      })
        .slice(0, 5)
        .map((place) => place.id),
      criteria: [
        city,
        area,
        budgets[budget].label,
        ...selectedFoods.map((index) => foods[index].label),
        purposes[purpose]?.label,
      ].filter(
        (item): item is string =>
          !!item && item !== defaultFilters.area && item !== defaultFilters.city,
      ),
    });
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="page-shell inner-page smart-page">
      {result && results ? (
        <RecommendationResults
          places={results}
          criteria={result.criteria}
          foodSelections={selectedFoods}
          random={priorities[priority].id === "random"}
          priority={priorities[priority].label}
          onEdit={() => setResult(null)}
          onDetail={onDetail}
          onMap={onMap}
        />
      ) : (
        <>
          <section className="smart-compact-header">
            <div>
              <span className="smart-kicker">
                <Icon name="sparkles" size={16} />
                Gợi ý thông minh
              </span>
              <h1>Hôm nay bạn muốn ăn gì?</h1>
              <p>Khám phá địa điểm phù hợp với nhu cầu của bạn và cảm nhận của thực khách.</p>
            </div>
            <img src={feast} alt="Mâm món ăn Việt Nam" />
          </section>
          <Preferences
            cities={cities}
            areas={areas}
            city={city}
            area={area}
            budget={budget}
            selectedFoods={selectedFoods}
            purpose={purpose}
            priority={priority}
            onCity={(value) => {
              setCity(value);
              setArea(defaultFilters.area);
            }}
            onArea={setArea}
            onBudget={setBudget}
            onFood={(index) =>
              setSelectedFoods((current) =>
                index < 0
                  ? []
                  : current.includes(index)
                    ? current.filter((item) => item !== index)
                    : [...current, index],
              )
            }
            onPurpose={setPurpose}
            onPriority={setPriority}
          />
          <div className="smart-cta">
            <div>
              <b>{selectedFoods.length ? `${selectedFoods.length} loại món` : "Mọi loại món"}</b>
              <span>
                {city} · {budgets[budget].label}
              </span>
            </div>
            <button onClick={findRecommendations}>
              <Icon name="sparkles" size={18} />
              Gợi ý cho tôi
            </button>
          </div>
        </>
      )}
    </main>
  );
}
