"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function EquipmentSearch({ value, onChange }: Props) {
  return (
    <div className="w-full">
      <label htmlFor="equipment-search" className="sr-only">
        Search equipment
      </label>
      <input
        id="equipment-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by name, description or category"
        autoComplete="off"
        className="w-full rounded-md border border-navy-900/10 bg-white px-4 py-3 text-sm text-navy-900 shadow-[var(--shadow-soft)] placeholder:text-navy-900/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
      />
    </div>
  );
}
