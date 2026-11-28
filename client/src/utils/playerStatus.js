export const isNotReserved = (player) =>
  player?.Reserved === false ||
  player?.Reserved === "No" ||
  player?.Reserved === "false" ||
  !player?.Reserved;
