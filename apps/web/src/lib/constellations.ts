// Mirrors the API seed so previews can be drawn without a round trip.
export const SHAPES: Record<string, [number, number][]> = {
  scorpius: [[88, 14], [76, 22], [66, 34], [58, 48], [52, 62], [40, 74], [24, 82], [12, 70]],
  libra: [[12, 62], [28, 40], [50, 24], [72, 40], [88, 62], [72, 78], [50, 84], [28, 78]],
  cassiopeia: [[8, 62], [24, 28], [46, 54], [66, 22], [90, 44], [78, 74], [50, 82], [30, 80]],
  'ursa-major': [[8, 34], [24, 44], [40, 50], [56, 40], [58, 62], [78, 70], [92, 44], [74, 24]],
  leo: [[20, 80], [14, 56], [26, 34], [44, 22], [58, 34], [52, 52], [74, 62], [90, 52]],
  lyra: [[50, 10], [38, 34], [62, 36], [34, 62], [66, 64], [42, 86], [58, 88], [50, 50]],
};
export const SCIENCE_LABEL: Record<string, string> = { astrology: 'Vedic astrology', numerology: 'Numerology', tarot: 'Tarot', palmistry: 'Palmistry', vastu: 'Vastu', gemology: 'Gemology' };
