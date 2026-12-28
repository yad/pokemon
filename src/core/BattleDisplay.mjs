export const capitalizeFirstLetter = (value = "") => {
  const characters = Array.from(value || "");
  const [first = ""] = characters;
  return `${first.toUpperCase()}${characters.slice(1).join("")}`;
};

export const getBattleSides = ({
  isLeague = false,
  opponentTrainer = "",
  localTrainer = "",
} = {}) => {
  // Après l'acceptation d'un défi, le destinataire est le joueur local.
  // Pour un replay sans profil correspondant, on conserve le challenger.
  const localSide = !isLeague && localTrainer && opponentTrainer === localTrainer
    ? "opponent"
    : "challenger";

  return {
    top: localSide === "challenger" ? "opponent" : "challenger",
    bottom: localSide,
  };
};
