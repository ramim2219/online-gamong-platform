export interface AnalogInput {
  x: number;
  y: number;
}

export const NEUTRAL_ANALOG_INPUT: Readonly<AnalogInput> = {
  x: 0,
  y: 0,
};

export const ANALOG_INPUT_EVENT =
  "gaming-platform:analog-input";