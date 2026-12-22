import { HEAT_PALETTE } from "../../lib/constants";

export function Legend() {
  return (
    <p className="legend">
      {["Gain >0.05", "Within ±0.05", "Loss ≤0.25", "Loss >0.25"].map((z, i) => (
        <span key={z} style={{ color: HEAT_PALETTE[i] }}>
          ● {z} s
        </span>
      ))}
    </p>
  );
}
