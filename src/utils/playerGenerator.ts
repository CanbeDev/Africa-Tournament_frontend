import { Player, PlayerPosition, PlayerRatings } from "@/types";

const africanFirstNames = [
  "Kwame", "Amara", "Chidinma", "Kofi", "Zola", "Tariq", "Femi", "Abeni",
  "Malik", "Nala", "Jabari", "Zuri", "Omari", "Amina", "Kwesi", "Nia",
  "Thabo", "Imani", "Rashid", "Ayo", "Sekou", "Folami", "Juma", "Zawadi"
];

const africanLastNames = [
  "Okafor", "Mensah", "Diallo", "Kamara", "Ndlovu", "Okoye", "Mwangi", "Banda",
  "Kone", "Dlamini", "Adeyemi", "Nkrumah", "Traore", "Mutombo", "Owusu", "Keita",
  "Mbeki", "Diop", "Sankara", "Lumumba", "Toure", "Musa", "Biko", "Sesay"
];

export const generatePlayerName = (): string => {
  const firstName = africanFirstNames[Math.floor(Math.random() * africanFirstNames.length)];
  const lastName = africanLastNames[Math.floor(Math.random() * africanLastNames.length)];
  return `${firstName} ${lastName}`;
};

export const generatePlayerRatings = (naturalPosition: PlayerPosition): PlayerRatings => {
  const ratings: PlayerRatings = {
    GK: 0,
    DF: 0,
    MD: 0,
    AT: 0,
  };

  // Generate natural position rating (50-100)
  ratings[naturalPosition] = Math.floor(Math.random() * 51) + 50;

  // Generate other positions (0-50)
  const otherPositions = (['GK', 'DF', 'MD', 'AT'] as PlayerPosition[]).filter(
    pos => pos !== naturalPosition
  );

  otherPositions.forEach(pos => {
    ratings[pos] = Math.floor(Math.random() * 51);
  });

  return ratings;
};

export const generatePlayer = (naturalPosition: PlayerPosition, isCaptain: boolean = false): Player => {
  return {
    id: `player-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name: generatePlayerName(),
    naturalPosition,
    ratings: generatePlayerRatings(naturalPosition),
    isCaptain,
  };
};

export const generateSquad = (captainPosition?: PlayerPosition): Player[] => {
  const squad: Player[] = [];
  
  // Position requirements
  const positions: { position: PlayerPosition; count: number }[] = [
    { position: 'GK', count: 3 },
    { position: 'DF', count: 8 },
    { position: 'MD', count: 7 },
    { position: 'AT', count: 5 },
  ];

  positions.forEach(({ position, count }) => {
    for (let i = 0; i < count; i++) {
      const isCaptain = position === captainPosition && i === 0;
      squad.push(generatePlayer(position, isCaptain));
    }
  });

  // Shuffle squad
  return squad.sort(() => Math.random() - 0.5);
};

export const calculateTeamRating = (squad: Player[]): number => {
  if (squad.length === 0) return 0;
  
  const totalRating = squad.reduce((sum, player) => {
    return sum + player.ratings[player.naturalPosition];
  }, 0);

  return Math.round(totalRating / squad.length);
};
