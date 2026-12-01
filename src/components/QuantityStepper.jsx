import { Minus, Plus } from 'lucide-react';

/** Quantity stepper used in the product modal and the cart drawer. */
export default function QuantityStepper({ value, min = 1, max = Infinity, onChange }) {
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        className="stepper-button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        className="stepper-button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
