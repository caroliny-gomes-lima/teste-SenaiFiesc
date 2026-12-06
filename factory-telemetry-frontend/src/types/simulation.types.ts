export type SimulationScenario =
  | "normal"
  | "overheat"
  | "safety-breach"
  | "combined";

export interface SimulationStatus {
  scenario: SimulationScenario;
  applied_scenario: SimulationScenario | null;
  pending: boolean;
  simulator_online: boolean;
  updated_at: string | null;
  last_seen: string | null;
}
