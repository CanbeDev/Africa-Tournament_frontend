import { Team, Match, MatchEvent, GoalScorer, TournamentStage } from "@/types";

const commentaryTemplates = {
  kickoff: [
    "The referee blows the whistle and we're underway!",
    "And the match begins! Both teams looking sharp.",
    "Here we go! The battle for supremacy starts now."
  ],
  possession: [
    "{team} controlling possession in midfield.",
    "Nice build-up play from {team}.",
    "{team} looking comfortable on the ball."
  ],
  attack: [
    "{team} building an attack down the right flank!",
    "Quick counter-attack from {team}!",
    "{team} pressing forward with numbers!"
  ],
  chance: [
    "Oh! {player} with a great chance!",
    "So close! {player} nearly breaks the deadlock!",
    "What a save! {player}'s effort denied!"
  ],
  goal: [
    "GOAL! {player} finds the back of the net! {teamA} {scoreA} - {scoreB} {teamB}",
    "IT'S IN! Brilliant finish from {player}! {teamA} {scoreA} - {scoreB} {teamB}",
    "WHAT A STRIKE! {player} scores! {teamA} {scoreA} - {scoreB} {teamB}"
  ],
  saved: [
    "Brilliant save by the goalkeeper!",
    "The keeper comes up big!",
    "Outstanding reflexes!"
  ],
  miss: [
    "Wide! That should have been a goal!",
    "Off target! The crowd groans!",
    "Missed opportunity!"
  ],
  halftime: [
    "The referee blows for half-time. {teamA} {scoreA} - {scoreB} {teamB}",
    "Half-time here. All square at the break."
  ],
  fulltime: [
    "FULL TIME! {teamA} {scoreA} - {scoreB} {teamB}",
    "The final whistle blows! What a match!",
    "It's over! {winner} advance to the next round!"
  ],
  dribble: [
    "{player} glides past his marker with ease!",
    "Silky footwork from {player} on the touchline.",
    "{player} wriggles through two challenges."
  ],
  pass: [
    "Crisp one-two from {team} to unlock space.",
    "{player} sprays a diagonal ball out wide.",
    "Incisive through ball splits the defense!"
  ],
  tackle: [
    "{player} times the tackle perfectly to win it back.",
    "Crunching challenge! {player} halts the attack.",
    "Superb defensive intervention by {player}."
  ],
  interception: [
    "{player} reads it and steps in to intercept.",
    "Loose pass cut out by {player}.",
    "Important interception stops a dangerous move."
  ],
  corner: [
    "Corner to {team}; big chance for the big men.",
    "{team} win a corner after sustained pressure.",
    "Corner kick upcoming—{team} load the box."
  ],
  freekick: [
    "Dangerous free-kick for {team} just outside the box.",
    "{player} stands over this promising free-kick.",
    "Free-kick won; {team} send the center-backs forward."
  ],
  throwin: [
    "Quick throw-in from {team} keeps the tempo high.",
    "{team} take a long throw into the area.",
    "Throw-in for {team} in the attacking third."
  ],
  injury: [
    "{player} is down and needs attention.",
    "Concern for {player} after that collision.",
    "Play paused; {player} looks shaken."
  ],
  penalty: [
    "Penalty! {team} with a golden opportunity.",
    "Ref points to the spot—huge moment for {team}.",
    "Spot kick awarded after a clumsy challenge."
  ],
  crowdReaction: [
    "The crowd erupts after that passage of play!",
    "Tension builds around the stadium.",
    "Roars from the stands as momentum shifts."
  ]
};

const getRandomTemplate = (templates: string[]) => {
  return templates[Math.floor(Math.random() * templates.length)];
};

const formatCommentary = (template: string, data: Record<string, any>) => {
  let result = template;
  Object.keys(data).forEach(key => {
    result = result.replace(new RegExp(`{${key}}`, 'g'), data[key]);
  });
  return result;
};

export const simulateMatchEvent = (
  minute: number,
  teamA: Team,
  teamB: Team,
  currentScore: [number, number],
  events: MatchEvent[]
): MatchEvent | null => {
  const eventId = `event-${Date.now()}-${Math.random()}`;
  
  // Calculate probabilities based on team ratings
  const ratingDiff = teamA.rating - teamB.rating;
  const teamAProbability = 0.5 + (ratingDiff / 200);
  
  const isTeamAAction = Math.random() < teamAProbability;
  const activeTeam = isTeamAAction ? teamA : teamB;
  const activePlayer = activeTeam.squad[Math.floor(Math.random() * 11)]; // First 11 players
  
  // Event type probabilities (tuned)
  const rand = Math.random();
  
  if (rand < 0.06) {
    // Goal event (6% chance)
    if (isTeamAAction) {
      currentScore[0]++;
    } else {
      currentScore[1]++;
    }
    
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.goal), {
      player: activePlayer.name,
      teamA: teamA.country,
      teamB: teamB.country,
      scoreA: currentScore[0],
      scoreB: currentScore[1]
    });
    
    return {
      id: eventId,
      minute,
      type: 'goal',
      teamId: activeTeam.id,
      playerId: activePlayer.id,
      playerName: activePlayer.name,
      description: commentary
    };
  } else if (rand < 0.18) {
    // Chance event (~12% cumulative)
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.chance), {
      player: activePlayer.name
    });
    
    return {
      id: eventId,
      minute,
      type: 'chance',
      teamId: activeTeam.id,
      playerId: activePlayer.id,
      playerName: activePlayer.name,
      description: commentary
    };
  } else if (rand < 0.33) {
    // Attack event (~15% cumulative)
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.attack), {
      team: activeTeam.country
    });
    
    return {
      id: eventId,
      minute,
      type: 'attack',
      teamId: activeTeam.id,
      description: commentary
    };
  } else if (rand < 0.48) {
    // Possession event (~15% cumulative)
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.possession), {
      team: activeTeam.country
    });
    
    return {
      id: eventId,
      minute,
      type: 'possession',
      teamId: activeTeam.id,
      description: commentary
    };
  } else if (rand < 0.56) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.dribble), {
      player: activePlayer.name
    });
    return { id: eventId, minute, type: 'dribble', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.64) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.pass), { player: activePlayer.name });
    return { id: eventId, minute, type: 'pass', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.69) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.tackle), { player: activePlayer.name });
    return { id: eventId, minute, type: 'tackle', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.73) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.interception), { player: activePlayer.name });
    return { id: eventId, minute, type: 'interception', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.77) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.corner), { team: activeTeam.country });
    return { id: eventId, minute, type: 'corner', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.81) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.freekick), { team: activeTeam.country, player: activePlayer.name });
    return { id: eventId, minute, type: 'freekick', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.83) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.throwin), { team: activeTeam.country });
    return { id: eventId, minute, type: 'throwin', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.86) {
    const commentary = getRandomTemplate(commentaryTemplates.crowdReaction);
    return { id: eventId, minute, type: 'crowdReaction', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.87) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.injury), { player: activePlayer.name });
    return { id: eventId, minute, type: 'injury', teamId: activeTeam.id, description: commentary };
  } else if (rand < 0.88) {
    const commentary = formatCommentary(getRandomTemplate(commentaryTemplates.penalty), { team: activeTeam.country });
    return { id: eventId, minute, type: 'penalty', teamId: activeTeam.id, description: commentary };
  }
  
  return null;
};

export const simulateFullMatch = (
  teamA: Team,
  teamB: Team,
  stage: TournamentStage,
  onEvent?: (event: MatchEvent) => void
): Match => {
  const matchId = `match-${Date.now()}`;
  const events: MatchEvent[] = [];
  const goalScorers: GoalScorer[] = [];
  const score: [number, number] = [0, 0];
  
  // Kickoff
  events.push({
    id: `event-0`,
    minute: 0,
    type: 'kickoff',
    teamId: '',
    description: getRandomTemplate(commentaryTemplates.kickoff)
  });
  
  // Simulate 90 minutes
  for (let minute = 1; minute <= 90; minute++) {
    const event = simulateMatchEvent(minute, teamA, teamB, score, events);
    
    if (event) {
      events.push(event);
      
      if (event.type === 'goal' && event.playerId) {
        goalScorers.push({
          playerId: event.playerId,
          playerName: event.playerName!,
          minute,
          type: 'normal'
        });
      }
      
      if (onEvent) {
        onEvent(event);
      }
    }
    
    // Half-time commentary
    if (minute === 45) {
      events.push({
        id: `event-halftime`,
        minute: 45,
        type: 'halftime',
        teamId: '',
        description: formatCommentary(getRandomTemplate(commentaryTemplates.halftime), {
          teamA: teamA.country,
          teamB: teamB.country,
          scoreA: score[0],
          scoreB: score[1]
        })
      });
    }
  }
  
  // Full-time
  const winner = score[0] > score[1] ? teamA.country : score[1] > score[0] ? teamB.country : 'Draw';
  events.push({
    id: `event-fulltime`,
    minute: 90,
    type: 'fulltime',
    teamId: '',
    description: formatCommentary(getRandomTemplate(commentaryTemplates.fulltime), {
      teamA: teamA.country,
      teamB: teamB.country,
      scoreA: score[0],
      scoreB: score[1],
      winner
    })
  });
  
  return {
    id: matchId,
    teamA,
    teamB,
    score,
    goalScorers,
    commentary: events,
    matchType: 'simulated',
    stage,
    status: 'completed',
    winner: winner !== 'Draw' ? winner : undefined
  };
};
