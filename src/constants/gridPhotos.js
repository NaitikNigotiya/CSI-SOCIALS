/**
 * CSI 3D Photo Archive - Organic Grid-Cell Photo Distribution System
 * 
 * Core Constraints:
 * 1. One Grid Cell = One Photograph.
 *    Derived directly from spherical coordinates: left = col*STEP, bottom = row*STEP.
 * 2. Organic randomized distribution:
 *    - Uses 181 unique photographs from public/photos/images.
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
    src: '/photos/images/DSC_0320.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 001',
  },
  {
    src: '/photos/images/DSC_0321.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 002',
  },
  {
    src: '/photos/images/DSC_0324.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 003',
  },
  {
    src: '/photos/images/DSC_0325.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 004',
  },
  {
    src: '/photos/images/DSC_0326.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 005',
  },
  {
    src: '/photos/images/DSC_0327.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 006',
  },
  {
    src: '/photos/images/DSC_0329.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 007',
  },
  {
    src: '/photos/images/DSC_0330.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 008',
  },
  {
    src: '/photos/images/DSC_0331.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 009',
  },
  {
    src: '/photos/images/DSC_0346.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 010',
  },
  {
    src: '/photos/images/DSC_0348.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 011',
  },
  {
    src: '/photos/images/DSC_0350.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 012',
  },
  {
    src: '/photos/images/DSC_0351.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 013',
  },
  {
    src: '/photos/images/DSC_0353.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 014',
  },
  {
    src: '/photos/images/DSC_0354.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 015',
  },
  {
    src: '/photos/images/DSC_0355.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 016',
  },
  {
    src: '/photos/images/DSC_0357.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 017',
  },
  {
    src: '/photos/images/DSC_0358.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 018',
  },
  {
    src: '/photos/images/DSC_0360.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 019',
  },
  {
    src: '/photos/images/DSC_0364.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 020',
  },
  {
    src: '/photos/images/DSC_0365.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 021',
  },
  {
    src: '/photos/images/DSC_0367.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 022',
  },
  {
    src: '/photos/images/DSC_0368.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 023',
  },
  {
    src: '/photos/images/DSC_0369.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 024',
  },
  {
    src: '/photos/images/DSC_0370.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 025',
  },
  {
    src: '/photos/images/DSC_0371.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 026',
  },
  {
    src: '/photos/images/DSC_0372.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 027',
  },
  {
    src: '/photos/images/DSC_0376.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 028',
  },
  {
    src: '/photos/images/DSC_0379.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 029',
  },
  {
    src: '/photos/images/DSC_0381.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 030',
  },
  {
    src: '/photos/images/DSC_0384.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 031',
  },
  {
    src: '/photos/images/DSC_0387.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 032',
  },
  {
    src: '/photos/images/DSC_0389.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 033',
  },
  {
    src: '/photos/images/DSC_0390.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 034',
  },
  {
    src: '/photos/images/DSC_0394.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 035',
  },
  {
    src: '/photos/images/DSC_0395.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 036',
  },
  {
    src: '/photos/images/DSC_0397.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 037',
  },
  {
    src: '/photos/images/DSC_0401.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 038',
  },
  {
    src: '/photos/images/DSC_0407.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 039',
  },
  {
    src: '/photos/images/DSC_0409.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 040',
  },
  {
    src: '/photos/images/DSC_0411.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 041',
  },
  {
    src: '/photos/images/DSC_0412.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 042',
  },
  {
    src: '/photos/images/DSC_0419.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 043',
  },
  {
    src: '/photos/images/DSC_0423.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 044',
  },
  {
    src: '/photos/images/DSC_0427.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 045',
  },
  {
    src: '/photos/images/DSC_0428.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 046',
  },
  {
    src: '/photos/images/DSC_0433.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 047',
  },
  {
    src: '/photos/images/DSC_0442.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 048',
  },
  {
    src: '/photos/images/DSC_0443.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 049',
  },
  {
    src: '/photos/images/DSC_0444.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 050',
  },
  {
    src: '/photos/images/DSC_0445.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 051',
  },
  {
    src: '/photos/images/DSC_0447.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 052',
  },
  {
    src: '/photos/images/DSC_0449.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 053',
  },
  {
    src: '/photos/images/DSC_0451.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 054',
  },
  {
    src: '/photos/images/DSC_0453.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 055',
  },
  {
    src: '/photos/images/DSC_0456.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 056',
  },
  {
    src: '/photos/images/DSC_0458.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 057',
  },
  {
    src: '/photos/images/DSC_0461.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 058',
  },
  {
    src: '/photos/images/DSC_0464.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 059',
  },
  {
    src: '/photos/images/DSC_0467.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 060',
  },
  {
    src: '/photos/images/DSC_0470.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 061',
  },
  {
    src: '/photos/images/DSC_0471.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 062',
  },
  {
    src: '/photos/images/DSC_0478.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 063',
  },
  {
    src: '/photos/images/DSC_0480.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 064',
  },
  {
    src: '/photos/images/DSC_0486.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 065',
  },
  {
    src: '/photos/images/DSC_0490.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 066',
  },
  {
    src: '/photos/images/DSC_0496.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 067',
  },
  {
    src: '/photos/images/DSC_0497.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 068',
  },
  {
    src: '/photos/images/DSC_0498.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 069',
  },
  {
    src: '/photos/images/DSC_0499.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 070',
  },
  {
    src: '/photos/images/DSC_0501.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 071',
  },
  {
    src: '/photos/images/DSC_0505.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 072',
  },
  {
    src: '/photos/images/DSC_0506.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 073',
  },
  {
    src: '/photos/images/DSC_0508.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 074',
  },
  {
    src: '/photos/images/DSC_0509.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 075',
  },
  {
    src: '/photos/images/DSC_0510.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 076',
  },
  {
    src: '/photos/images/DSC_0511.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 077',
  },
  {
    src: '/photos/images/DSC_0512.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 078',
  },
  {
    src: '/photos/images/DSC_0514.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 079',
  },
  {
    src: '/photos/images/DSC_0517.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 080',
  },
  {
    src: '/photos/images/DSC_0518.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 081',
  },
  {
    src: '/photos/images/DSC_0521.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 082',
  },
  {
    src: '/photos/images/DSC_0523.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 083',
  },
  {
    src: '/photos/images/DSC_0524.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 084',
  },
  {
    src: '/photos/images/DSC_0525.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 085',
  },
  {
    src: '/photos/images/DSC_0531.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 086',
  },
  {
    src: '/photos/images/DSC_0532.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 087',
  },
  {
    src: '/photos/images/DSC_0533.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 088',
  },
  {
    src: '/photos/images/DSC_0537.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 089',
  },
  {
    src: '/photos/images/DSC_0538.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 090',
  },
  {
    src: '/photos/images/DSC_0541.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 091',
  },
  {
    src: '/photos/images/DSC_0544.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 092',
  },
  {
    src: '/photos/images/DSC_0545.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 093',
  },
  {
    src: '/photos/images/DSC_0546.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 094',
  },
  {
    src: '/photos/images/DSC_0547.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 095',
  },
  {
    src: '/photos/images/DSC_0548.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 096',
  },
  {
    src: '/photos/images/DSC_0549.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 097',
  },
  {
    src: '/photos/images/DSC_0550.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 098',
  },
  {
    src: '/photos/images/DSC_0551.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 099',
  },
  {
    src: '/photos/images/DSC_0553.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 100',
  },
  {
    src: '/photos/images/DSC_0554.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 101',
  },
  {
    src: '/photos/images/DSC_0556.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 102',
  },
  {
    src: '/photos/images/DSC_0557.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 103',
  },
  {
    src: '/photos/images/DSC_0558.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 104',
  },
  {
    src: '/photos/images/DSC_0560.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 105',
  },
  {
    src: '/photos/images/DSC_0561.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 106',
  },
  {
    src: '/photos/images/DSC_0566.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 107',
  },
  {
    src: '/photos/images/DSC_0568.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 108',
  },
  {
    src: '/photos/images/DSC_0570.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 109',
  },
  {
    src: '/photos/images/DSC_0572.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 110',
  },
  {
    src: '/photos/images/DSC_0575.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 111',
  },
  {
    src: '/photos/images/DSC_0581.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 112',
  },
  {
    src: '/photos/images/DSC_0589.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 113',
  },
  {
    src: '/photos/images/DSC_0592.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 114',
  },
  {
    src: '/photos/images/DSC_0593.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 115',
  },
  {
    src: '/photos/images/DSC_0594.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 116',
  },
  {
    src: '/photos/images/DSC_0596.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 117',
  },
  {
    src: '/photos/images/DSC_0600.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 118',
  },
  {
    src: '/photos/images/DSC_0607.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 119',
  },
  {
    src: '/photos/images/DSC_0609.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 120',
  },
  {
    src: '/photos/images/DSC_0612.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 121',
  },
  {
    src: '/photos/images/DSC_0614.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 122',
  },
  {
    src: '/photos/images/DSC_0619.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 123',
  },
  {
    src: '/photos/images/DSC_0620.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 124',
  },
  {
    src: '/photos/images/DSC_0622.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 125',
  },
  {
    src: '/photos/images/DSC_0625.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 126',
  },
  {
    src: '/photos/images/DSC_0626.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 127',
  },
  {
    src: '/photos/images/DSC_0628.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 128',
  },
  {
    src: '/photos/images/IMG_0977.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 129',
  },
  {
    src: '/photos/images/IMG_0986.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 130',
  },
  {
    src: '/photos/images/IMG_0998.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 131',
  },
  {
    src: '/photos/images/IMG_0999.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 132',
  },
  {
    src: '/photos/images/IMG_1002.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 133',
  },
  {
    src: '/photos/images/IMG_1017.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 134',
  },
  {
    src: '/photos/images/IMG_1020.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 135',
  },
  {
    src: '/photos/images/IMG_1024.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 136',
  },
  {
    src: '/photos/images/IMG_1026.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 137',
  },
  {
    src: '/photos/images/IMG_1032.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 138',
  },
  {
    src: '/photos/images/IMG_1033.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 139',
  },
  {
    src: '/photos/images/IMG_1041.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 140',
  },
  {
    src: '/photos/images/IMG_1044.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 141',
  },
  {
    src: '/photos/images/IMG_1046.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 142',
  },
  {
    src: '/photos/images/IMG_1124.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 143',
  },
  {
    src: '/photos/images/IMG_1195.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 144',
  },
  {
    src: '/photos/images/IMG_1196.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 145',
  },
  {
    src: '/photos/images/IMG_1205.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 146',
  },
  {
    src: '/photos/images/IMG_1209.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 147',
  },
  {
    src: '/photos/images/IMG_1213.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 148',
  },
  {
    src: '/photos/images/IMG_1223.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 149',
  },
  {
    src: '/photos/images/IMG_1226.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 150',
  },
  {
    src: '/photos/images/IMG_1311.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 151',
  },
  {
    src: '/photos/images/IMG_1316.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 152',
  },
  {
    src: '/photos/images/IMG_1322.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 153',
  },
  {
    src: '/photos/images/IMG_1336.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 154',
  },
  {
    src: '/photos/images/IMG_1365.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 155',
  },
  {
    src: '/photos/images/IMG_1372.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 156',
  },
  {
    src: '/photos/images/IMG_1376.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 157',
  },
  {
    src: '/photos/images/IMG_1410.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 158',
  },
  {
    src: '/photos/images/IMG_1415.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 159',
  },
  {
    src: '/photos/images/IMG_1429.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 160',
  },
  {
    src: '/photos/images/IMG_1442.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 161',
  },
  {
    src: '/photos/images/IMG_1478.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 162',
  },
  {
    src: '/photos/images/IMG_1503.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 163',
  },
  {
    src: '/photos/images/IMG_8519.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 164',
  },
  {
    src: '/photos/images/IMG_8526.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 165',
  },
  {
    src: '/photos/images/IMG_8532.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 166',
  },
  {
    src: '/photos/images/IMG_8593.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 167',
  },
  {
    src: '/photos/images/IMG_8594.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 168',
  },
  {
    src: '/photos/images/IMG_8595.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 169',
  },
  {
    src: '/photos/images/IMG_8621.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 170',
  },
  {
    src: '/photos/images/IMG_8623.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 171',
  },
  {
    src: '/photos/images/IMG_8626.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 172',
  },
  {
    src: '/photos/images/IMG_8628.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 173',
  },
  {
    src: '/photos/images/IMG_8631.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 174',
  },
  {
    src: '/photos/images/IMG_8640.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 175',
  },
  {
    src: '/photos/images/IMG_8714.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 176',
  },
  {
    src: '/photos/images/IMG_8715.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 177',
  },
  {
    src: '/photos/images/IMG_8724.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 178',
  },
  {
    src: '/photos/images/IMG_8753.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 179',
  },
  {
    src: '/photos/images/IMG_8762.jpg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 180',
  },
  {
    src: '/photos/images/IMG_8777.JPG.jpeg',
    category: 'CSI Photo Archive',
    alt: 'CSI Bennett University Archive · Photo 181',
  },
];

/**
 * Generates an organic, balanced, non-repetitive distribution of photo cells
 * across the 24 spherical columns and 22 wrapped latitude rows (528 total cells).
 */
export function generateOrganicPhotoDistribution(seed = 19650228, targetCount = CSI_PHOTO_POOL.length) {
  const rng = createRng(seed);
  const COLS = 24;
  const ROWS = [-11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const MIN_ROW = -11;
  const NUM_ROWS = ROWS.length;

  const occupied = new Set();
  const key = (c, r) => `${c},${r}`;

  // Evaluate distance 1 and distance 2 neighbors around (c, r) in wrapped grid space
  function getNeighborCounts(c, r) {
    let n1 = 0;
    let n2 = 0;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nc = (c + dc + COLS) % COLS;
        const nr = ((r - MIN_ROW + dr + NUM_ROWS) % NUM_ROWS) + MIN_ROW;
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

  const cap = Math.min(targetCount, allCandidates.length);

  // Two-pass organic sampling: first keep n1 < 2 for airy spacing, then relax to n1 < 4 if needed
  for (const maxN1 of [2, 3, 4, 9]) {
    while (occupied.size < cap) {
      const scored = [];

      for (const { c, r } of allCandidates) {
        if (occupied.has(key(c, r))) continue;

        const { n1, n2 } = getNeighborCounts(c, r);
        if (n1 >= maxN1) continue;

        let weight = 1.0;
        if (n1 === 0) {
          if (n2 === 0) weight *= 3.0;
          else if (n2 === 1) weight *= 2.0;
          else if (n2 === 2) weight *= 1.1;
          else weight *= 0.55;
        } else if (n1 === 1) {
          weight *= 0.4;
        } else if (n1 === 2) {
          weight *= 0.14;
        } else {
          weight *= 0.04;
        }

        const latFactor = Math.cos((r / 12) * (Math.PI / 2));
        weight *= (0.6 + 0.4 * Math.max(0.1, latFactor));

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
    if (occupied.size >= cap) break;
  }

  // Deterministically shuffle photo pool so original and new photos mix evenly
  const shuffledPool = [...CSI_PHOTO_POOL];
  for (let i = shuffledPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
  }

  const sortedCells = Array.from(occupied).map((k) => {
    const [c, r] = k.split(',').map(Number);
    return { c, r };
  });

  const poolLen = shuffledPool.length;
  return sortedCells.map(({ c, r }, idx) => {
    const asset = shuffledPool[idx % poolLen];
    return {
      id: `csi-photo-${idx.toString().padStart(3, '0')}`,
      src: asset.src,
      thumbSrc: asset.src,
      col: c,
      row: r,
      category: asset.category,
      alt: asset.alt,
    };
  });
}

// Fixed deterministic distribution exported for the dome
export const GRID_PHOTOS = generateOrganicPhotoDistribution();
