/**
 * CSI 3D Photo Archive - Organic Grid-Cell Photo Distribution System
 * 
 * Core Constraints:
 * 1. One Grid Cell = One Photograph.
 *    Derived directly from spherical coordinates: left = col*STEP, bottom = row*STEP.
 * 2. Organic randomized distribution:
 *    - Uses real photographs from public/photos/images.
 *    - Deterministic via seeded PRNG (Mulberry32) for perfectly stable placement across rotations.
 */

// Mulberry32 deterministic seeded random generator
function createRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pool of authentic CSI Bennett University photograph assets from public/photos/images
const CSI_PHOTO_POOL = [
  {
    src: '/photos/images/IMG_0977.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 01',
  },
  {
    src: '/photos/images/IMG_0986.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 02',
  },
  {
    src: '/photos/images/IMG_0998.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 03',
  },
  {
    src: '/photos/images/IMG_0999.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 04',
  },
  {
    src: '/photos/images/IMG_1002.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 05',
  },
  {
    src: '/photos/images/IMG_1017.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 06',
  },
  {
    src: '/photos/images/IMG_1020.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 07',
  },
  {
    src: '/photos/images/IMG_1024.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 08',
  },
  {
    src: '/photos/images/IMG_1026.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 09',
  },
  {
    src: '/photos/images/IMG_1032.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 10',
  },
  {
    src: '/photos/images/IMG_1033.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 11',
  },
  {
    src: '/photos/images/IMG_1041.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 12',
  },
  {
    src: '/photos/images/IMG_1044.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 13',
  },
  {
    src: '/photos/images/IMG_1046.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 14',
  },
  {
    src: '/photos/images/IMG_1124.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 15',
  },
  {
    src: '/photos/images/IMG_1195.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 16',
  },
  {
    src: '/photos/images/IMG_1196.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 17',
  },
  {
    src: '/photos/images/IMG_1205.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 18',
  },
  {
    src: '/photos/images/IMG_1209.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 19',
  },
  {
    src: '/photos/images/IMG_1213.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 20',
  },
  {
    src: '/photos/images/IMG_1223.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 21',
  },
  {
    src: '/photos/images/IMG_1226.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 22',
  },
  {
    src: '/photos/images/IMG_1311.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 23',
  },
  {
    src: '/photos/images/IMG_1316.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 24',
  },
  {
    src: '/photos/images/IMG_1322.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 25',
  },
  {
    src: '/photos/images/IMG_1336.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 26',
  },
  {
    src: '/photos/images/IMG_1365.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 27',
  },
  {
    src: '/photos/images/IMG_1372.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 28',
  },
  {
    src: '/photos/images/IMG_1376.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 29',
  },
  {
    src: '/photos/images/IMG_1410.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 30',
  },
  {
    src: '/photos/images/IMG_1415.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 31',
  },
  {
    src: '/photos/images/IMG_1429.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 32',
  },
  {
    src: '/photos/images/IMG_1442.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 33',
  },
  {
    src: '/photos/images/IMG_1478.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 34',
  },
  {
    src: '/photos/images/IMG_1503.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 35',
  },
  {
    src: '/photos/images/IMG_8519.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 36',
  },
  {
    src: '/photos/images/IMG_8526.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 37',
  },
  {
    src: '/photos/images/IMG_8532.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 38',
  },
  {
    src: '/photos/images/IMG_8593.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 39',
  },
  {
    src: '/photos/images/IMG_8594.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 40',
  },
  {
    src: '/photos/images/IMG_8595.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 41',
  },
  {
    src: '/photos/images/IMG_8621.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 42',
  },
  {
    src: '/photos/images/IMG_8623.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 43',
  },
  {
    src: '/photos/images/IMG_8626.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 44',
  },
  {
    src: '/photos/images/IMG_8628.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 45',
  },
  {
    src: '/photos/images/IMG_8631.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 46',
  },
  {
    src: '/photos/images/IMG_8640.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 47',
  },
  {
    src: '/photos/images/IMG_8631.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 48',
  },
  {
    src: '/photos/images/IMG_8714.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 49',
  },
  {
    src: '/photos/images/IMG_8715.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 50',
  },
  {
    src: '/photos/images/IMG_8724.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 51',
  },
  {
    src: '/photos/images/IMG_8753.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 52',
  },
  {
    src: '/photos/images/IMG_8762.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 53',
  },
  {
    src: '/photos/images/IMG_8777.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 54',
  },
];

/**
 * Generates an organic, balanced, non-repetitive distribution of photo cells
 * across the 24 spherical columns (360 degrees) and usable latitude rows.
 */
export function generateOrganicPhotoDistribution(seed = 19650228, targetCount = 56) {
  const rng = createRng(seed);
  const COLS = 24;
  const ROWS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

  const occupied = new Set();
  const key = (c, r) => `${c},${r}`;

  // Evaluate distance 1 and distance 2 neighbors around (c, r)
  function getNeighborCounts(c, r) {
    let n1 = 0;
    let n2 = 0;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nc = (c + dc + COLS) % COLS; // Cyclical longitude wrapping
        const nr = r + dr;
        const dist = Math.max(Math.abs(dc), Math.abs(dr));
        if (occupied.has(key(nc, nr))) {
          if (dist === 1) n1++;
          else if (dist === 2) n2++;
        }
      }
    }
    return { n1, n2 };
  }

  const allCandidates = [];
  for (let c = 0; c < COLS; c++) {
    for (const r of ROWS) {
      allCandidates.push({ c, r });
    }
  }

  // Iteratively sample candidate cells using soft density scoring
  while (occupied.size < targetCount) {
    const scored = [];

    for (const { c, r } of allCandidates) {
      if (occupied.has(key(c, r))) continue;

      const { n1, n2 } = getNeighborCounts(c, r);

      // Soft constraint: strictly avoid dense clumps (>= 2 immediate neighbors)
      if (n1 >= 2) continue;

      let weight = 1.0;
      if (n1 === 1) {
        // Allow occasional adjacent pairs (natural organic grouping)
        weight *= 0.35;
      } else {
        // n1 === 0: Boost underpopulated areas to prevent large empty voids
        if (n2 === 0) weight *= 2.8;
        else if (n2 === 1) weight *= 1.8;
        else if (n2 === 2) weight *= 1.0;
        else weight *= 0.5; // Avoid macro-overcrowding
      }

      // Latitude weighting according to spherical surface area
      const latFactor = Math.cos((r / 8) * (Math.PI / 2));
      weight *= (0.6 + 0.4 * latFactor);

      scored.push({ c, r, weight });
    }

    if (scored.length === 0) break;

    const totalWeight = scored.reduce((sum, s) => sum + s.weight, 0);
    let randVal = rng() * totalWeight;
    let chosen = scored[0];
    for (const s of scored) {
      randVal -= s.weight;
      if (randVal <= 0) {
        chosen = s;
        break;
      }
    }

    occupied.add(key(chosen.c, chosen.r));
  }

  // Map each selected cell to a photograph from the CSI pool
  const photos = [];
  let photoIdx = 0;

  // Sort occupied cells deterministically
  const sortedCells = Array.from(occupied).map((k) => {
    const [c, r] = k.split(',').map(Number);
    return { c, r };
  });

  // Shuffle asset assignment smoothly across all photos in pool
  const poolLen = CSI_PHOTO_POOL.length;
  sortedCells.forEach(({ c, r }, idx) => {
    const asset = CSI_PHOTO_POOL[(photoIdx++) % poolLen];
    photos.push({
      id: `csi-photo-${idx.toString().padStart(2, '0')}`,
      src: asset.src,
      thumbSrc: asset.src,
      col: c,
      row: r,
      category: asset.category,
      alt: asset.alt,
    });
  });

  return photos;
}

// Fixed deterministic distribution exported for the dome
export const GRID_PHOTOS = generateOrganicPhotoDistribution();
