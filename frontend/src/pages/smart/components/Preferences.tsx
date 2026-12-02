// Hiển thị nhóm lựa chọn địa phương, ngân sách, món, mục đích và cách xếp hạng.
import type { ReactNode } from "react";
import Icon from "../../../components/Icon";
import { images } from "../../../data/places";
import { defaultFilters } from "../../../lib/places";
import { budgets, foods, priorities, purposes } from "../recommendations";

// Dùng chung khung tiêu đề và nội dung cho từng nhóm lựa chọn.
function PreferenceSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className={`preference-section ${step > 2 ? "preference-wide" : ""}`}>
      <div className="preference-title">
        <span>{step}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Preferences({
  cities,
  areas,
  city,
  area,
  budget,
  selectedFoods,
  purpose,
  priority,
  onCity,
  onArea,
  onBudget,
  onFood,
  onPurpose,
  onPriority,
}: {
  cities: string[];
  areas: string[];
  city: string;
  area: string;
  budget: number;
  selectedFoods: number[];
  purpose: number;
  priority: number;
  onCity: (value: string) => void;
  onArea: (value: string) => void;
  onBudget: (value: number) => void;
  onFood: (value: number) => void;
  onPurpose: (value: number) => void;
  onPriority: (value: number) => void;
}) {
  return (
    <div className="preference-layout">
      <PreferenceSection
        step={1}
        title="Bạn muốn ăn ở đâu?"
        description="Chọn tỉnh thành và khu vực."
      >
        <div className="location-controls">
          <label>
            <Icon name="search" size={16} />
            <select aria-label="Tỉnh thành" value={city} onChange={(e) => onCity(e.target.value)}>
              <option>{defaultFilters.city}</option>
              {cities.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            <Icon name="pin" size={16} />
            <select aria-label="Khu vực" value={area} onChange={(e) => onArea(e.target.value)}>
              <option>{defaultFilters.area}</option>
              {areas.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          {city !== defaultFilters.city && areas.length > 0 && (
            <div className="popular-locations">
              <small>Chọn nhanh</small>
              {areas.slice(0, 3).map((item) => (
                <button key={item} onClick={() => onArea(item)}>
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </PreferenceSection>
      <PreferenceSection
        step={2}
        title="Ngân sách mỗi người"
        description="Dựa trên khoảng giá của quán."
      >
        <div className="budget-options">
          {budgets.map(({ label }, index) => (
            <button
              aria-pressed={budget === index}
              className={budget === index ? "selected" : ""}
              key={label}
              onClick={() => onBudget(index)}
            >
              {budget === index && <Icon name="check" size={14} />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </PreferenceSection>
      <PreferenceSection
        step={3}
        title="Bạn thích ăn món gì?"
        description="Có thể chọn nhiều loại món."
      >
        <div className="food-preference-grid">
          {[...foods, { label: "Không có yêu cầu", image: "" }].map(({ label, image }, index) => {
            const any = index === foods.length;
            const selected = any ? selectedFoods.length === 0 : selectedFoods.includes(index);
            return (
              <button
                key={label}
                aria-pressed={selected}
                className={selected ? "selected" : ""}
                onClick={() => onFood(any ? -1 : index)}
              >
                <img
                  src={any ? images.hero : `${import.meta.env.BASE_URL}images/${image}.webp`}
                  alt=""
                  loading="lazy"
                />
                <span>{label}</span>
                {selected && (
                  <i>
                    <Icon name="check" size={13} />
                  </i>
                )}
              </button>
            );
          })}
        </div>
      </PreferenceSection>
      <PreferenceSection
        step={4}
        title="Bạn muốn trải nghiệm như thế nào?"
        description="Tiêu chí bổ sung, không bắt buộc."
      >
        <div className="purpose-grid">
          {[...purposes, { label: "Không có yêu cầu", icon: "reset" }].map(
            ({ label, icon }, index) => {
              const value = index === purposes.length ? -1 : index;
              return (
                <button
                  key={label}
                  aria-pressed={purpose === value}
                  className={purpose === value ? "selected" : ""}
                  onClick={() => onPurpose(value)}
                >
                  <Icon name={icon} size={20} />
                  <span>{label}</span>
                  {purpose === value && (
                    <i>
                      <Icon name="check" size={12} />
                    </i>
                  )}
                </button>
              );
            },
          )}
        </div>
      </PreferenceSection>
      <PreferenceSection
        step={5}
        title="Bạn ưu tiên điều gì?"
        description="Chọn cách sắp xếp các quán phù hợp."
      >
        <div className="priority-grid">
          {priorities.map(({ id, icon, label, description }, index) => (
            <button
              key={id}
              aria-pressed={priority === index}
              className={priority === index ? "selected" : ""}
              onClick={() => onPriority(index)}
            >
              <span className="radio-dot" />
              <i>
                <Icon name={icon} size={19} />
              </i>
              <span>
                <b>{label}</b>
                <small>{description}</small>
              </span>
            </button>
          ))}
        </div>
      </PreferenceSection>
    </div>
  );
}
