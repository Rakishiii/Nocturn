/* NOCTURN product data: single source of truth. */
(function () {
  var APPAREL = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  window.NOCTURN_PRODUCTS = [
    {
      id: 'nx-07-runner',
      name: 'NX-07 Runner',
      code: 'NX-07-CNC',
      category: 'footwear',
      price: 185,
      batch: 'Batch 07 / 500 pairs',
      badge: 'New',
      featured: 1,
      sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'],
      colorways: [
        { id: 'concrete', name: 'Concrete', colors: { upper: '#c9c6bf', overlays: '#8a8a85', sole: '#f7f6f2', laces: '#1c1c1a', tag: '#ff4f00' }, soldOut: ['EU 39', 'EU 46'] },
        { id: 'rust-signal', name: 'Rust Signal', colors: { upper: '#c2410c', overlays: '#7c2d12', sole: '#efe7dc', laces: '#f7f6f2', tag: '#f4d02a' }, soldOut: ['EU 39', 'EU 44'] },
        { id: 'glacier', name: 'Glacier', colors: { upper: '#b9d6df', overlays: '#5e7f8a', sole: '#f7f6f2', laces: '#1c1c1a', tag: '#ff4f00' }, soldOut: ['EU 45'] }
      ],
      description: 'A night runner built in seven layers. Low, wide, quiet. Made for the walk home.',
      details: ['Weight 310 g (EU 42)', 'Heel-to-toe drop 8 mm', 'Seven-layer construction', 'Reflective heel tab', 'Batch 07 / 500 pairs'],
      materials: ['Upper: ballistic mesh', 'Overlays: suede, 1.4 mm', 'Midsole: dual-density foam', 'Outsole: carbon rubber, 4 mm lugs', 'Laces: waxed flat cotton']
    },
    {
      id: 'night-shift-hoodie',
      name: 'Night Shift Hoodie',
      code: 'NS-07-HDY',
      category: 'tops',
      price: 120,
      batch: 'Batch 07 / 800 units',
      badge: 'New',
      featured: 2,
      sizes: APPAREL,
      colorways: [
        { id: 'asphalt', name: 'Asphalt', colors: { body: '#2a2a27', trim: '#1c1c1a', print: '#ff4f00' }, soldOut: ['XS'] },
        { id: 'concrete', name: 'Concrete', colors: { body: '#c9c6bf', trim: '#a9a69f', print: '#1c1c1a' }, soldOut: [] },
        { id: 'signal', name: 'Signal', colors: { body: '#ff4f00', trim: '#d94300', print: '#1c1c1a' }, soldOut: ['XXL'] }
      ],
      description: 'Heavyweight hoodie with a puff print back graphic. Boxy through the body, dropped shoulder.',
      details: ['Heavyweight 480gsm', 'Puff print back graphic', 'Double-layer hood', 'Flat waxed drawstrings', 'Ribbed cuffs and hem'],
      materials: ['100% cotton fleece, 480gsm', 'Rib: 95% cotton, 5% elastane']
    },
    {
      id: 'shift-tee',
      name: 'Shift Tee',
      code: 'NS-07-TEE',
      category: 'tops',
      price: 55,
      batch: 'Batch 07 / 1200 units',
      featured: 4,
      sizes: APPAREL,
      colorways: [
        { id: 'chalk', name: 'Chalk', colors: { body: '#f7f6f2', trim: '#e4e2dc', print: '#1c1c1a' }, soldOut: [] },
        { id: 'asphalt', name: 'Asphalt', colors: { body: '#2a2a27', trim: '#1c1c1a', print: '#f7f6f2' }, soldOut: ['XS', 'S'] }
      ],
      description: 'Boxy midweight tee. Small chest mark, nothing else to say.',
      details: ['Midweight 240gsm', 'Boxy fit, dropped shoulder', 'Chest logo print', 'Ribbed crew neck'],
      materials: ['100% combed cotton jersey']
    },
    {
      id: 'cargo-pant-07',
      name: 'Cargo Pant 07',
      code: 'CP-07-CRG',
      category: 'tops',
      price: 140,
      batch: 'Batch 07 / 600 units',
      featured: 3,
      sizes: APPAREL,
      colorways: [
        { id: 'asphalt', name: 'Asphalt', colors: { body: '#2a2a27', trim: '#1c1c1a', print: '#ff4f00' }, soldOut: [] },
        { id: 'olive', name: 'Olive', colors: { body: '#4b4f3a', trim: '#383b2b', print: '#f4d02a' }, soldOut: ['M'] }
      ],
      description: 'Relaxed cargo with articulated knees and two bellows pockets. Cinch the hem for the late train.',
      details: ['Relaxed straight leg', 'Articulated knees', 'Two bellows cargo pockets', 'Drawcord hem', 'Signal pull tab'],
      materials: ['100% cotton ripstop, 280gsm']
    },
    {
      id: 'night-cap',
      name: 'Night Cap',
      code: 'NC-07-CAP',
      category: 'accessories',
      price: 45,
      batch: 'Batch 07 / 400 units',
      featured: 6,
      sizes: ['One size'],
      colorways: [
        { id: 'asphalt', name: 'Asphalt', colors: { body: '#2a2a27', trim: '#1c1c1a', print: '#ff4f00' }, soldOut: [] },
        { id: 'signal', name: 'Signal', colors: { body: '#ff4f00', trim: '#d94300', print: '#1c1c1a' }, soldOut: [] }
      ],
      description: 'Six-panel cap with a low crown and a stitched 07 on the front.',
      details: ['Six-panel, low crown', 'Embroidered 07 front', 'Metal slide strap', 'Pre-curved brim'],
      materials: ['100% cotton twill']
    },
    {
      id: 'crew-socks',
      name: 'Crew Socks 3-pack',
      code: 'CS-07-3PK',
      category: 'accessories',
      price: 28,
      batch: 'Batch 07 / 1500 packs',
      featured: 7,
      sizes: ['EU 39-42', 'EU 43-46'],
      colorways: [
        { id: 'mixed', name: 'Mixed', colors: { body: '#f7f6f2', trim: '#1c1c1a', print: '#ff4f00' }, soldOut: [] }
      ],
      description: 'Three pairs of ribbed crew socks. Cushioned sole, signal toe stripe.',
      details: ['Three pairs per pack', 'Cushioned footbed', 'Ribbed leg', 'Knitted 07 at the cuff'],
      materials: ['78% cotton, 20% polyamide, 2% elastane']
    },
    {
      id: 'utility-tote',
      name: 'Utility Tote',
      code: 'UT-07-TOT',
      category: 'accessories',
      price: 65,
      batch: 'Batch 07 / 200 units',
      badge: 'Low stock',
      featured: 5,
      sizes: ['One size'],
      colorways: [
        { id: 'concrete', name: 'Concrete', colors: { body: '#c9c6bf', trim: '#1c1c1a', print: '#ff4f00' }, soldOut: [] }
      ],
      description: 'Heavy canvas tote with webbing straps and a zip pocket inside. Carries a laptop and a change of shirt.',
      details: ['18 L capacity', 'Webbing shoulder straps', 'Inner zip pocket', 'Taped NOCTURN label'],
      materials: ['16 oz cotton canvas', 'Nylon webbing']
    },
    {
      id: 'coach-jacket-06',
      name: 'Coach Jacket 06',
      code: 'CJ-06-CCH',
      category: 'tops',
      price: 210,
      batch: 'Batch 06 / 300 units',
      badge: 'Sold out',
      featured: 8,
      sizes: APPAREL,
      colorways: [
        { id: 'asphalt', name: 'Asphalt', colors: { body: '#2a2a27', trim: '#1c1c1a', print: '#f4d02a' }, soldOut: APPAREL.slice() }
      ],
      description: 'Last drop\'s coach jacket. Gone in eleven minutes. Restock 03.25.',
      details: ['Snap front', 'Mesh lining', 'Drawcord hem', 'Back print'],
      materials: ['100% nylon taffeta shell', 'Polyester mesh lining']
    }
  ];

  window.getProduct = function (id) {
    return window.NOCTURN_PRODUCTS.find(function (p) { return p.id === id; }) || null;
  };
})();
