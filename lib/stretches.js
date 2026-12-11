// A fixed library of gentle seated stretches. Nothing is generated.
// seconds = hold time per side (or total time for rep-based moves). sides = 1 or 2.

export const STRETCHES = [
  // Neck
  { id: 'chin-tuck', name: 'Chin tucks', areas: ['neck', 'upperBack'], seconds: 40, sides: 1, reps: true,
    steps: ['Sit tall, eyes level.', 'Gently slide your chin straight back, making a slight "double chin". Don\'t tip your head down.', 'Hold 3–5 seconds, release. Repeat slowly, about 8 times.'] },
  { id: 'neck-side', name: 'Side neck stretch', areas: ['neck', 'shoulders'], seconds: 20, sides: 2,
    steps: ['Sit tall and let your shoulders drop.', 'Tilt your ear toward your shoulder until you feel a gentle stretch on the other side.', 'For a little more, hold the edge of the seat with the hand on the stretching side. Breathe slowly.'] },
  { id: 'neck-turn', name: 'Neck rotation', areas: ['neck'], seconds: 15, sides: 2,
    steps: ['Sit tall, shoulders relaxed.', 'Slowly turn your head to look over your shoulder, only as far as is comfortable.', 'Hold and breathe, then come back to centre.'] },
  { id: 'look-pocket', name: 'Look-to-pocket stretch', areas: ['neck', 'shoulders'], seconds: 20, sides: 2,
    steps: ['Turn your head about halfway toward one side.', 'Gently tip your nose down toward that side\'s front pocket.', 'Keep the opposite shoulder relaxed and low.'] },

  // Shoulders
  { id: 'shoulder-rolls', name: 'Shoulder rolls', areas: ['shoulders', 'upperBack'], seconds: 30, sides: 1, reps: true,
    steps: ['Let your arms hang loosely.', 'Lift your shoulders up, roll them back, then let them drop down.', 'Repeat about 10 slow circles.'] },
  { id: 'cross-body', name: 'Cross-body shoulder stretch', areas: ['shoulders', 'upperBack'], seconds: 20, sides: 2,
    steps: ['Bring one arm across your chest at shoulder height.', 'With the other hand, gently hug it closer, just above the elbow.', 'Keep the shoulder down, away from your ear.'] },
  { id: 'chest-open', name: 'Chest opener', areas: ['shoulders', 'upperBack'], seconds: 20, sides: 1,
    steps: ['Scoot toward the front of your chair.', 'Clasp your hands behind your back, or hold the back edge of the seat.', 'Gently draw your shoulder blades together and lift your chest. Keep your chin level.'] },
  { id: 'reach-up', name: 'Overhead reach', areas: ['shoulders', 'upperBack'], seconds: 15, sides: 1,
    steps: ['Interlace your fingers and turn your palms to face up.', 'Reach up toward the ceiling, growing tall through your spine.', 'Keep your shoulders away from your ears and breathe.'] },

  // Upper back
  { id: 'blade-squeeze', name: 'Shoulder blade squeeze', areas: ['upperBack', 'shoulders'], seconds: 40, sides: 1, reps: true,
    steps: ['Sit tall with your arms relaxed.', 'Squeeze your shoulder blades back and down, as if tucking them into your back pockets.', 'Hold 5 seconds, release. Repeat about 6 times.'] },
  { id: 'cat-cow', name: 'Seated cat–cow', areas: ['upperBack', 'lowerBack'], seconds: 40, sides: 1, reps: true,
    steps: ['Hands on your knees, feet flat.', 'Breathe in: lift your chest and gently arch your back, eyes slightly up.', 'Breathe out: round your back and drop your chin. Repeat slowly about 6 times.'] },
  { id: 'chair-extension', name: 'Chair-back extension', areas: ['upperBack'], seconds: 30, sides: 1, reps: true,
    steps: ['Sit back so your upper back meets the top of the chair. Skip this if the chair back is low or wobbly.', 'Hands lightly behind your head, elbows wide.', 'Lean back over the chair a little, then return. Repeat 5 times, small and slow.'] },
  { id: 'seated-twist', name: 'Seated twist', areas: ['upperBack', 'lowerBack'], seconds: 20, sides: 2,
    steps: ['Sit tall, feet flat, hips facing forward.', 'Turn your upper body to one side, holding the armrest or chair back lightly.', 'Grow taller as you breathe in. Turn only as far as is comfortable.'] },
  { id: 'side-reach', name: 'Overhead side bend', areas: ['upperBack', 'lowerBack', 'shoulders'], seconds: 15, sides: 2,
    steps: ['Sit tall and raise one arm overhead.', 'Lean gently to the opposite side, reaching up and over.', 'Keep both sitting bones on the seat.'] },

  // Lower back
  { id: 'pelvic-tilt', name: 'Seated pelvic tilts', areas: ['lowerBack', 'hips'], seconds: 30, sides: 1, reps: true,
    steps: ['Sit near the front of your chair, feet flat.', 'Slowly roll your pelvis back (slight slump), then forward (small arch in your low back).', 'Stay in a comfortable range. About 10 slow tilts.'] },
  { id: 'knee-hug', name: 'Seated knee hug', areas: ['lowerBack', 'hips'], seconds: 20, sides: 2,
    steps: ['Sit tall; hold the chair with one hand if you need to.', 'Lift one knee and hug it gently toward your chest.', 'Keep your back tall, then lower slowly.'] },
  { id: 'forward-lean', name: 'Seated forward lean', areas: ['lowerBack'], seconds: 20, sides: 1,
    steps: ['Feet wide and flat. Make sure your chair won\'t roll away.', 'Slowly lean forward, letting your arms and head hang toward the floor.', 'Breathe, then come up slowly, pushing your hands on your thighs.'],
    caution: 'Skip this one if you feel dizzy or it makes back pain worse.' },

  // Hips & legs
  { id: 'figure-4', name: 'Seated figure-4', areas: ['hips', 'lowerBack'], seconds: 20, sides: 2,
    steps: ['Rest one ankle on the opposite knee.', 'Sit tall and gently lean your chest forward until you feel a stretch in the outer hip.', 'Keep your back straight and don\'t push the knee down.'] },
  { id: 'hamstring', name: 'Seated hamstring stretch', areas: ['hips', 'lowerBack'], seconds: 20, sides: 2,
    steps: ['Scoot forward and straighten one leg, heel on the floor, toes up.', 'Keep your back straight and hinge forward from your hips.', 'Stop at a gentle pull behind the thigh.'] },
  { id: 'inner-thigh', name: 'Seated inner-thigh stretch', areas: ['hips'], seconds: 20, sides: 1,
    steps: ['Sit near the front of the chair with your feet wide.', 'Rest your hands on your knees and lean forward slightly with a straight back.', 'Gently press your knees outward until you feel a mild stretch.'] },
  { id: 'marching', name: 'Seated marching', areas: ['hips'], seconds: 30, sides: 1, reps: true,
    steps: ['Sit tall, hands on the edges of the seat.', 'Lift one knee a few inches, lower it, then the other.', 'Keep an easy rhythm, about 20 lifts.'] },

  // Wrists & forearms
  { id: 'wrist-flexor', name: 'Wrist flexor stretch', areas: ['wrists'], seconds: 20, sides: 2,
    steps: ['Hold one arm out in front, palm up, elbow straight.', 'With your other hand, gently pull the fingers down and back.', 'Feel the stretch along the inside of your forearm.'] },
  { id: 'wrist-extensor', name: 'Wrist extensor stretch', areas: ['wrists'], seconds: 20, sides: 2,
    steps: ['Hold one arm out in front, palm down.', 'With your other hand, gently bend the wrist so your fingers point toward the floor.', 'Feel the stretch along the top of your forearm.'] },
  { id: 'fist-fan', name: 'Fist to fan', areas: ['wrists'], seconds: 20, sides: 1, reps: true,
    steps: ['Hold both hands in front of you.', 'Make a soft fist, then spread your fingers wide.', 'Repeat about 10 times.'] },
  { id: 'wrist-circles', name: 'Wrist circles', areas: ['wrists'], seconds: 20, sides: 1, reps: true,
    steps: ['Let your hands hang loosely in front of you.', 'Slowly circle your wrists about 10 times one way, then 10 times the other.'] },
  { id: 'prayer', name: 'Prayer stretch', areas: ['wrists'], seconds: 20, sides: 1,
    steps: ['Press your palms together in front of your chest, fingers pointing up.', 'Keeping palms together, slowly lower your hands toward your waist until you feel a gentle stretch.'] },
];

export const byId = (id) => STRETCHES.find((s) => s.id === id);

/**
 * Pick stretches for a break, weighted toward the areas that hurt.
 * Stretches flagged "this hurts" twice are never picked. Recent ones are less likely.
 */
export function pickStretches(pain, hurt, recent, n = 3) {
  const anyPain = Object.values(pain).some((v) => v > 0);
  const pool = STRETCHES.filter((s) => (hurt[s.id] || 0) < 2).map((s) => {
    const painScore = s.areas.reduce((sum, a) => sum + (pain[a] || 0), 0);
    let w = anyPain ? (painScore > 0 ? 1 + painScore : 0.1) : 1;
    if (recent.includes(s.id)) w *= 0.15;
    return { s, w };
  });
  const picked = [];
  while (picked.length < n && pool.length) {
    const total = pool.reduce((t, p) => t + p.w, 0);
    let r = Math.random() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      r -= pool[i].w;
      if (r <= 0) break;
    }
    picked.push(pool.splice(i, 1)[0].s);
  }
  return picked;
}

export const POSTURE_MESSAGES = [
  'Shoulders down and back, away from your ears.',
  'Chin back – stack your head over your shoulders.',
  'Feet flat on the floor, knees about level with hips.',
  'Sit back so the chair supports your lower back.',
  'Unclench your jaw and let your shoulders drop.',
  'Eyes level with the top of your screen?',
  'Elbows relaxed by your sides, wrists straight.',
  'Grow tall: imagine a string lifting the top of your head.',
  'Take one slow breath into your belly.',
  'Leaning toward the screen? Slide back in your seat.',
  'Look 20 feet away for 20 seconds to rest your eyes.',
  'Check your low back – a small curve, not a slump.',
];

// Shown when someone snoozes a stretch break. Dry, nerdy, never preachy.
export const SNOOZE_JOKES = [
  'Snoozed. Your spine has logged this as technical debt.',
  'Deferred. Your back will push this to production later.',
  'Snoozed. Gravity, notably, did not.',
  'Your future self has been cc’d on this decision.',
  'Snoozed. Your posture is now running in legacy mode.',
  'Noted. Your hamstrings are drafting a strongly worded memo.',
  'Ten minutes. Your vertebrae are compounding the interest.',
  'Snoozed. Newton would like a word about your shoulders.',
  'Fine. Your shoulders just moved 2 mm closer to your ears.',
  'Snoozed. Even Schrödinger’s cat stretches in both states.',
  'Postponed. Entropy accepts your offer.',
  'Snoozed. Your chair is thrilled. Your spine has questions.',
];
