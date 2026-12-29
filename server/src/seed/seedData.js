// Verified fashion photography curated per category (local studio assets + verified Unsplash WebP portrait URLs)

const IMG = {
  heroDesktop: '/images/hero-banner.jpg',
  heroMobile: '/images/hero-mobile.jpg',
  editorial: '/images/featured-editorial.jpg',
  punjabi: '/images/punjabi-suit.jpg',
  kurti: '/images/kurti-studio.jpg',
  handbag: '/images/handbag-studio.jpg',
  jewellery: '/images/jewellery-studio.jpg',
  footwear: '/images/footwear-studio.jpg',
  dresses: [
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1664076458686-3449062080ac?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1708272552082-921aceb09cdb?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1737188550207-df877c6392dc?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1613423755148-0ff5515d60be?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1638612913084-b3110044a5a4?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1601677083135-5b8c8affad82?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1706816997780-bb3b56f9b106?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1714807596355-c3b2dd584834?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1588186941286-724357304676?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  western: [
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1617647858823-2424b6dc472f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1608234808654-2a8875faa7fd?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1677246791501-85875b1ab187?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1616065297556-f05bc00c9a3e?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1731412673523-93af46c2c1dd?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1712759519800-121e6ded66ee?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1608234808066-453aa67d0bee?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  ethnic: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1646979200020-941e1deb2670?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1739429942851-9083ee185d3d?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1572470176170-98fa8abcb741?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1614940685083-c5409b57da6e?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1693023656257-87c142566ad3?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1708182564325-fb1d3a3864d3?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1610030469839-f909584b43f1?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  kurti: [
    '/images/kurti-studio.jpg',
    'https://images.unsplash.com/photo-1597983073750-16f5ded1321f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1708534419572-6e6614a53ca1?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1708534246055-d7b149acb731?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1597983073512-90bd150e19f6?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1727417074534-c4d43f57bdbb?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1723135170367-9a4d69000fd3?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1650603697724-6492ae0e2e63?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  coords: [
    '/images/featured-editorial.jpg',
    'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1622113811634-93941531166d?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1744349350500-0eae86d074f2?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1745152051530-e3a2a01e044a?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1745152049993-11bb9fd9afbd?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1594597881755-c9cc88d21552?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1706822326557-c1d91e554f3c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  tops: [
    'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775983224-43dae05da876?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775986647-b2fd38120e9f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775988639-e9fe3b7d94fd?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1674384613407-43e021208955?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775983313-756dd3ac2569?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1675379086716-95bf8a4d22f2?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775983078-6e9ee94aff4d?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704775991298-38b9139fdad9?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  handbags: [
    '/images/handbag-studio.jpg',
    'https://images.unsplash.com/photo-1682745230951-8a5aa9a474a0?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1614179689702-355944cd0918?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1575202332411-b01fe9ace7a8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1575032617751-6ddec2089882?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1683921470299-b8f0f3331657?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1598099947145-e85739e7ca28?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1575403538007-acb790100421?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1612902456551-333ac5afa26e?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1630484179057-75e24310e2ff?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  jewellery: [
    '/images/jewellery-studio.jpg',
    'https://images.unsplash.com/photo-1590166223826-12dee1677420?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1610214354095-684029c14300?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1648291531524-97afa1c2ac30?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1704957205327-9fbd44d683b7?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1614113753022-06b2575e4f4c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1623303179820-de8ec58b03dc?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1665194132409-36fc84b2fe87?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1665198112626-3c5c26a53f62?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1622584940190-0cedd29ebaa8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1584126321309-46d2a53adda0?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1694199756130-b32c87b98dff?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  footwear: [
    '/images/footwear-studio.jpg',
    'https://images.unsplash.com/photo-1590099033615-be195f8d575c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1553545985-1e0d8781d5db?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1585488434451-7ee645d0574b?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1563112643-5b286536a949?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1554238113-6d3dbed5cf55?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1630386474440-8f2e6d752a98?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
  accessories: [
    'https://images.unsplash.com/photo-1644665958440-3f635af45420?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1667043100316-f4d1d94ffa74?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1678030094407-f24a326337e8?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1651313950238-7f569c1fc2ba?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1696395396125-ff8efb19b89f?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1696395396162-fdf3d4c8367c?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1717839320269-3bda06096ea6?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
    'https://images.unsplash.com/photo-1610838089137-bae3993a1cc5?ixid=NHwxMjA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=900&q=80&fm=webp',
  ],
};

export const initialCategories = [
  { name: 'New Arrivals', slug: 'new-arrivals', description: 'Freshly tailored silhouettes from our latest seasonal atelier release.', image: IMG.heroMobile, featured: true, displayOrder: 1 },
  { name: 'Western Wear', slug: 'western-wear', description: 'Architectural blazers, crepe trousers, and effortless day-to-evening separates.', image: IMG.western[0], featured: true, displayOrder: 2 },
  { name: 'Ethnic Wear', slug: 'ethnic-wear', description: 'Hand-loomed Chanderi sarees, organza anarkalis, and festive heritage couture.', image: IMG.ethnic[0], featured: true, displayOrder: 3 },
  { name: 'Punjabi Suits', slug: 'punjabi-suits', description: 'Artisanal silk & phulkari-inspired Patiala and straight salwar ensembles.', image: IMG.punjabi, featured: true, displayOrder: 4 },
  { name: 'Kurti Sets', slug: 'kurti-sets', description: 'Breathable Chanderi and mulmul kurta sets for refined everyday grace.', image: IMG.kurti[0], featured: true, displayOrder: 5 },
  { name: 'Designer Dresses', slug: 'designer-dresses', description: 'Bias-cut silk slips, pleated midis, and sculpted evening gowns.', image: IMG.dresses[0], featured: true, displayOrder: 6 },
  { name: 'Co-ord Sets', slug: 'co-ord-sets', description: 'Harmonized Belgian linen and satin two-piece ensembles.', image: IMG.coords[0], featured: true, displayOrder: 7 },
  { name: 'Tops and Blouses', slug: 'tops-and-blouses', description: 'Luminous satin camisoles, poplin shirts, and draped silk blouses.', image: IMG.tops[0], featured: true, displayOrder: 8 },
  { name: 'Handbags', slug: 'handbags', description: 'Structured leather top-handles, artisanal clutches, and everyday totes.', image: IMG.handbags[0], featured: true, displayOrder: 9 },
  { name: 'Jewellery', slug: 'jewellery', description: 'Handcrafted 22k gold-toned pearl drops, kundan cuffs, and heirloom chains.', image: IMG.jewellery[0], featured: true, displayOrder: 10 },
  { name: 'Footwear', slug: 'footwear', description: 'Embellished bridal juttis and minimalist leather block-heel mules.', image: IMG.footwear[0], featured: true, displayOrder: 11 },
  { name: 'Accessories', slug: 'accessories', description: 'Hand-rolled silk scarves, atelier eyewear, and sculpted hair ornaments.', image: IMG.accessories[0], featured: true, displayOrder: 12 },
  { name: 'Sale Collection', slug: 'sale-collection', description: 'Limited seasonal privileges across selected atelier silhouettes.', image: IMG.dresses[1], featured: true, displayOrder: 13 },
];

const colorPalettes = [
  [
    { name: 'Warm Ivory', hex: '#FAF7F2' },
    { name: 'Champagne', hex: '#D8BEA3' },
    { name: 'Dark Espresso', hex: '#382923' },
  ],
  [
    { name: 'Soft Beige', hex: '#EFE4D8' },
    { name: 'Mocha Brown', hex: '#765548' },
    { name: 'Muted Gold', hex: '#AF8B5C' },
  ],
  [
    { name: 'Champagne Gold', hex: '#AF8B5C' },
    { name: 'Alabaster', hex: '#FAF7F2' },
    { name: 'Rose Taupe', hex: '#B98E82' },
  ],
  [
    { name: 'Espresso', hex: '#382923' },
    { name: 'Sandstone', hex: '#D8BEA3' },
  ],
];

function buildCategoryProducts(category, items, options = {}) {
  const {
    sizes = ['XS', 'S', 'M', 'L', 'XL'],
    imagesPool,
    fabricDefault,
    careDefault,
    prefix,
    basePrice,
  } = options;

  return items.map((item, idx) => {
    const slug = item.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const price = item.price ?? basePrice + idx * 450;
    const discountPercent = item.discountPercent ?? (idx % 3 === 0 ? 15 : idx % 5 === 0 ? 20 : 0);
    const discountPrice =
      discountPercent > 0 ? Math.round((price * (100 - discountPercent)) / 100) : null;
    const primaryImg = item.image || imagesPool[idx % imagesPool.length];
    const secondaryImg = imagesPool[(idx + 1) % imagesPool.length];
    const palette = colorPalettes[idx % colorPalettes.length];

    return {
      name: item.name,
      slug,
      sku: `MB-${prefix}-${String(idx + 1).padStart(3, '0')}`,
      description:
        item.description ||
        `Tailored in small runs at the Maa Boutique Mumbai atelier, the ${item.name} pairs ${item.fabric || fabricDefault} with refined proportions for effortless poise from day to evening.`,
      fabric: item.fabric || fabricDefault,
      fabricCare: careDefault,
      careInstructions: careDefault,
      deliveryInfo:
        'Dispatches within 24–48 hours. Complimentary express delivery above ₹2,999.',
      returnInfo: 'Easy 14-day return or size exchange on unworn items with tags.',
      category,
      price,
      discountPrice,
      discountPercent,
      images: primaryImg === secondaryImg ? [primaryImg] : [primaryImg, secondaryImg],
      sizes: item.sizes || sizes,
      colors: palette.map((c, cIdx) => ({
        name: c.name,
        hex: c.hex,
        image: cIdx === 0 ? primaryImg : secondaryImg,
      })),
      tags: [category.toLowerCase(), (item.fabric || fabricDefault).toLowerCase(), 'atelier', 'luxury'],
      stock: item.stock ?? (idx % 7 === 0 ? 6 : 14 + (idx % 18)),
      soldCount: 12 + ((idx * 7) % 45),
      rating: 0,
      numReviews: 0,
      isNewArrival: item.isNewArrival ?? idx < 3,
      isBestSeller: item.isBestSeller ?? idx % 3 === 1,
      isTrending: item.isTrending ?? idx % 2 === 0,
      isFeatured: item.isFeatured ?? idx < 2,
      isArchived: false,
    };
  });
}

const designerDresses = buildCategoryProducts(
  'Designer Dresses',
  [
    { name: 'Aurelia Champagne Silk Maxi Dress', price: 8999, discountPercent: 20, image: IMG.heroMobile, isNewArrival: true, isBestSeller: true, isFeatured: true, fabric: '100% Mulberry Silk Satin' },
    { name: 'Serena Pleated Midi Wrap Dress', price: 6499, discountPercent: 15, fabric: 'Silk Georgette Chiffon' },
    { name: 'Solange Sculpted Off-Shoulder Gown', price: 14999, discountPercent: 20, fabric: 'Double-Faced Silk Satin' },
    { name: 'Celeste Bias-Cut Slip Dress', price: 5999, discountPercent: 0, fabric: 'EcoVero Viscose Satin' },
    { name: 'Amara Tiered Linen Sundress', price: 4799, discountPercent: 10, fabric: 'Belgian Linen' },
    { name: 'Vespera Draped Column Evening Dress', price: 11499, discountPercent: 15, fabric: 'Heavy Japanese Crepe' },
    { name: 'Nadia Organza Lantern Sleeve Midi', price: 7899, discountPercent: 0, fabric: 'Silk Organza & Cotton Voile' },
    { name: 'Isolde Square-Neck Poplin Dress', price: 4499, discountPercent: 15, fabric: 'Organic Supima Cotton' },
    { name: 'Rhea Asymmetric Pleated Gown', price: 12999, discountPercent: 20, fabric: 'Crinkled Silk Chiffon' },
    { name: 'Elvira Belted Shirt Midi Dress', price: 5299, discountPercent: 0, fabric: 'Tencel Lyocell Twill' },
    { name: 'Zoya Hand-Smocked Resort Maxi', price: 6899, discountPercent: 10, fabric: 'Handloom Mulmul' },
  ],
  { imagesPool: IMG.dresses, fabricDefault: 'Mulberry Silk Blend', careDefault: 'Dry clean only. Steam on reverse.', prefix: 'DRS', basePrice: 5499 }
);

const westernWear = buildCategoryProducts(
  'Western Wear',
  [
    { name: 'Margaux Double-Breasted Wool Blazer', price: 9499, discountPercent: 0, isBestSeller: true, isFeatured: true, fabric: 'Virgin Wool & Cupro' },
    { name: 'Vespera High-Waist Palazzo Trousers', price: 4699, discountPercent: 20, fabric: 'Japanese Triacetate Crepe' },
    { name: 'Sienna Tailored Linen Trench Coat', price: 10999, discountPercent: 15, fabric: 'Water-Repellent Linen Twill' },
    { name: 'Camille Single-Breasted Espresso Blazer', price: 8299, discountPercent: 10, fabric: 'Merino Wool Blend' },
    { name: 'Elena Pleated Wide-Leg Trousers', price: 4299, discountPercent: 0, fabric: 'Viscose Suiting Crepe' },
    { name: 'Claire Structured Waistcoat Vest', price: 3799, discountPercent: 15, fabric: 'Heavy Belgian Linen' },
    { name: 'Aveline Satin Pencil Midi Skirt', price: 4199, discountPercent: 0, fabric: 'Heavyweight Mulberry Satin' },
    { name: 'Nora Belted Wool-Blend Overcoat', price: 12499, discountPercent: 20, fabric: 'Brushed Wool Cashmere' },
    { name: 'Mila Tailored Cigarette Trousers', price: 3899, discountPercent: 0, fabric: 'Stretch Cotton Gabardine' },
    { name: 'Talia Cropped Boucle Jacket', price: 7499, discountPercent: 15, fabric: 'Textured Cotton Boucle' },
  ],
  { imagesPool: IMG.western, fabricDefault: 'Tailored Suiting Blend', careDefault: 'Dry clean recommended.', prefix: 'WST', basePrice: 4499 }
);

const ethnicWear = buildCategoryProducts(
  'Ethnic Wear',
  [
    { name: 'Zaraiah Organza Embroidered Anarkali', price: 13999, discountPercent: 15, isNewArrival: true, isFeatured: true, fabric: 'Pure Silk Organza & Crepe' },
    { name: 'Noor Chanderi Silk Saree Ensemble', price: 11999, discountPercent: 20, isBestSeller: true, sizes: ['Free Size'], fabric: 'Handloom Chanderi Silk' },
    { name: 'Inaya Velvet & Tissue Kurta Set', price: 12499, discountPercent: 20, fabric: 'Micro-Velvet & Tissue Silk' },
    { name: 'Meher Kanjeevaram Zari Border Saree', price: 16999, discountPercent: 10, sizes: ['Free Size'], fabric: 'Pure Mulberry Kanjeevaram' },
    { name: 'Roshni Banarasi Brocade Lehenga Set', price: 18999, discountPercent: 15, fabric: 'Banarasi Katan Silk' },
    { name: 'Aayat Ivory Chikankari Sharara Set', price: 9899, discountPercent: 0, fabric: 'Hand-Embroidered Georgette' },
    { name: 'Tara Sequined Champagne Tissue Saree', price: 10499, discountPercent: 20, sizes: ['Free Size'], fabric: 'Crushed Silk Tissue' },
    { name: 'Sana Gotta Patti Festive Gharara', price: 11299, discountPercent: 15, fabric: 'Chanderi Silk Blend' },
    { name: 'Kavya Hand-Painted Kalamkari Dupatta Set', price: 7999, discountPercent: 0, fabric: 'Tussar Silk' },
    { name: 'Niharika Floral Organza Pre-Draped Saree', price: 13499, discountPercent: 15, sizes: ['XS', 'S', 'M', 'L'], fabric: 'Silk Organza' },
  ],
  { imagesPool: IMG.ethnic, fabricDefault: 'Handloom Silk', careDefault: 'Specialist dry clean only. Store in breathable muslin.', prefix: 'ETH', basePrice: 8999 }
);

const punjabiSuits = buildCategoryProducts(
  'Punjabi Suits',
  [
    { name: 'Amrit Sage & Gold Silk Punjabi Suit', price: 7499, discountPercent: 15, image: IMG.punjabi, isNewArrival: true, isFeatured: true, fabric: 'Pure Modal Silk & Organza' },
    { name: 'Heer Champagne Phulkari Patiala Set', price: 6999, discountPercent: 20, fabric: 'Chanderi Silk & Cotton' },
    { name: 'Bani Ivory Zari Embroidered Salwar Suit', price: 8299, discountPercent: 0, fabric: 'Raw Silk & Net Dupatta' },
    { name: 'Simran Rosewood Tilla Work Punjabi Suit', price: 8999, discountPercent: 15, fabric: 'Crepe Silk' },
    { name: 'Gurbani Pastel Tissue Patiala Ensemble', price: 7899, discountPercent: 10, fabric: 'Tissue Silk & Organza' },
    { name: 'Sehaj Maroon Velvet Winter Salwar Suit', price: 10499, discountPercent: 20, fabric: 'Silk Velvet' },
    { name: 'Kiran Floral Handloom Dhoti Salwar Set', price: 6299, discountPercent: 0, fabric: 'Cotton Silk' },
    { name: 'Nimrat Pearl-Laced Straight Punjabi Suit', price: 7199, discountPercent: 15, fabric: 'Pure Viscose Georgette' },
    { name: 'Noorani Antique Gold Gota Patiala Suit', price: 8499, discountPercent: 10, fabric: 'Banarasi Brocade & Chiffon' },
    { name: 'Parneet Minimalist Mocha Silk Salwar', price: 6799, discountPercent: 0, fabric: 'Habotai Silk' },
  ],
  { imagesPool: [IMG.punjabi, ...IMG.ethnic], fabricDefault: 'Modal Silk & Organza', careDefault: 'Dry clean only. Steam dupatta gently.', prefix: 'PNJ', basePrice: 6499 }
);

const kurtiSets = buildCategoryProducts(
  'Kurti Sets',
  [
    { name: 'Ira Hand-Embroidered Chanderi Kurti Set', price: 4299, discountPercent: 15, image: IMG.kurti[0], isNewArrival: true, isFeatured: true, fabric: 'Handloom Chanderi Cotton' },
    { name: 'Meera Ivory Mulmul Chikankari Kurta Set', price: 3899, discountPercent: 10, fabric: '100% Cotton Mulmul' },
    { name: 'Anvi Block-Printed Sage Straight Kurti Set', price: 2999, discountPercent: 20, fabric: 'Organic Cambric Cotton' },
    { name: 'Diya Beige Pintuck Linen Kurta & Pant', price: 4599, discountPercent: 0, fabric: 'Linen Cotton Blend' },
    { name: 'Sia Mirror-Work Festive Kurti Co-ord', price: 5199, discountPercent: 15, fabric: 'Modal Satin' },
    { name: 'Ruhi Pleated A-Line Cotton Kurti Set', price: 3299, discountPercent: 0, fabric: 'Handspun Khadi Cotton' },
    { name: 'Vanya Scalloped Hem Organza Kurti Set', price: 5499, discountPercent: 20, fabric: 'Cotton Silk & Organza' },
    { name: 'Kiara Champagne Zari Neckline Kurti Set', price: 4899, discountPercent: 10, fabric: 'Chanderi Silk Cotton' },
    { name: 'Naina Tiered Anarkali Daily Kurti Set', price: 3699, discountPercent: 0, fabric: 'Breathable Viscose' },
    { name: 'Alia Tie-Dye Bandhani Kurti & Palazzo', price: 4199, discountPercent: 15, fabric: 'Modal Silk' },
  ],
  { imagesPool: IMG.kurti, fabricDefault: 'Chanderi Cotton', careDefault: 'Gentle cold hand wash or dry clean.', prefix: 'KRT', basePrice: 3299 }
);

const coordSets = buildCategoryProducts(
  'Co-ord Sets',
  [
    { name: 'Camille Linen Tailored Co-ord Set', price: 5999, discountPercent: 15, image: IMG.coords[0], isNewArrival: true, isBestSeller: true, isFeatured: true, fabric: '100% Belgian Linen' },
    { name: 'Clara Ribbed Knit & Skirt Co-ord', price: 5499, discountPercent: 0, fabric: 'Merino Wool & Silk' },
    { name: 'Eloise Satin Lounge Shirt & Trouser Set', price: 4899, discountPercent: 20, fabric: 'Mulberry Viscose Satin' },
    { name: 'Marisol Resort Crop Top & Culotte Set', price: 4299, discountPercent: 10, fabric: 'Linen Viscose' },
    { name: 'Veda Printed Silk Tunic & Pant Co-ord', price: 6299, discountPercent: 15, fabric: 'Pure Habotai Silk' },
    { name: 'Freya Belted Vest & Wide Pant Set', price: 5799, discountPercent: 0, fabric: 'Cotton Twill' },
    { name: 'Sloane Draped Cape & Palazzo Set', price: 6799, discountPercent: 20, fabric: 'Japanese Crepe' },
    { name: 'Tessa Textured Jacquard Two-Piece Set', price: 5299, discountPercent: 0, fabric: 'Cotton Jacquard' },
    { name: 'Ayla Relaxed Ivory Resort Co-ord', price: 4499, discountPercent: 15, fabric: 'Organic Linen' },
    { name: 'Liana Pleated Bustier & Skirt Co-ord', price: 5899, discountPercent: 10, fabric: 'Silk Blend Organza' },
  ],
  { imagesPool: IMG.coords, fabricDefault: 'Belgian Linen', careDefault: 'Cold gentle wash or dry clean.', prefix: 'CRD', basePrice: 4699 }
);

const topsAndBlouses = buildCategoryProducts(
  'Tops and Blouses',
  [
    { name: 'Elodie Draped Satin Blouse', price: 2999, discountPercent: 20, isNewArrival: true, isBestSeller: true, fabric: 'EcoVero Viscose Satin' },
    { name: 'Celeste Crisp Poplin Tie-Waist Shirt', price: 2699, discountPercent: 15, isBestSeller: true, fabric: '100% Organic Supima Cotton' },
    { name: 'Maeve Silk Cowl-Neck Camisole', price: 2499, discountPercent: 0, fabric: '100% Mulberry Silk' },
    { name: 'Bianca Puff-Sleeve Organza Blouse', price: 3299, discountPercent: 15, fabric: 'Silk Organza & Cotton' },
    { name: 'Odette Ribbed Cashmere Knit Top', price: 3799, discountPercent: 10, fabric: 'Merino Cashmere Blend' },
    { name: 'Rina Embroidered Linen Peplum Top', price: 2899, discountPercent: 0, fabric: 'Belgian Linen' },
    { name: 'Hana Asymmetric Wrap Silk Shirt', price: 3499, discountPercent: 20, fabric: 'Crepe de Chine Silk' },
    { name: 'Lara Pleated High-Neck Blouse', price: 2799, discountPercent: 0, fabric: 'Georgette Chiffon' },
    { name: 'Zuri Broderie Anglaise Ivory Top', price: 2599, discountPercent: 15, fabric: 'Swiss Cotton Voile' },
    { name: 'Nia Structured Corset Satin Top', price: 3199, discountPercent: 10, fabric: 'Duchess Satin' },
  ],
  { imagesPool: IMG.tops, fabricDefault: 'Viscose Satin', careDefault: 'Hand wash cold inside out.', prefix: 'TOP', basePrice: 2499 }
);

const handbags = buildCategoryProducts(
  'Handbags',
  [
    { name: 'Kala Ghoda Structured Top-Handle Tote', price: 7999, discountPercent: 15, image: IMG.handbags[0], isNewArrival: true, isFeatured: true, fabric: 'Full-Grain Vegan Calfskin' },
    { name: 'Aurelia Champagne Quilted Clutch', price: 4299, discountPercent: 10, fabric: 'Pebbled Nappa Leather' },
    { name: 'Sienna Saddle Crossbody Bag', price: 5499, discountPercent: 0, fabric: 'Vegetable-Tanned Leather' },
    { name: 'Zara Embroidered Zardozi Potli Bag', price: 3499, discountPercent: 20, fabric: 'Raw Silk & Velvet' },
    { name: 'Maison Minimalist Shoulder Baguette', price: 4999, discountPercent: 0, fabric: 'Smooth Italian Grain' },
    { name: 'Alabaster Woven Raffia & Leather Tote', price: 5999, discountPercent: 15, fabric: 'Natural Raffia & Calfskin' },
    { name: 'Noelle Gold-Clasp Evening Minaudiere', price: 4599, discountPercent: 20, fabric: 'Brushed Brass & Satin' },
    { name: 'Cleo Everyday Slouchy Hobo Bag', price: 6299, discountPercent: 0, fabric: 'Supple Suede & Leather' },
  ],
  { imagesPool: IMG.handbags, sizes: ['One Size'], fabricDefault: 'Artisanal Leather', careDefault: 'Wipe with dry soft cloth. Store in dust bag.', prefix: 'BAG', basePrice: 4299 }
);

const jewellery = buildCategoryProducts(
  'Jewellery',
  [
    { name: 'Maharani Pearl & Kundan Drop Earrings', price: 2499, discountPercent: 15, image: IMG.jewellery[0], isNewArrival: true, isBestSeller: true, fabric: '22k Gold-Plated Brass & Freshwater Pearls' },
    { name: 'Noor Polki Cuff Bracelet', price: 3299, discountPercent: 10, fabric: '22k Gold Vermeil & Uncut Polki' },
    { name: 'Aurelia Layered Baroque Pearl Necklace', price: 3999, discountPercent: 0, fabric: 'Freshwater Pearls & Gold-Plated Silver' },
    { name: 'Chandni Meenakari Jhumka Earrings', price: 2199, discountPercent: 20, fabric: 'Hand-Enamelled Brass' },
    { name: 'Serena Minimalist Gold Hoop Set', price: 1499, discountPercent: 0, fabric: '18k Gold-Plated Sterling Silver' },
    { name: 'Tara Delicate Choker & Stud Suite', price: 4499, discountPercent: 15, fabric: 'Kundan & Pearl' },
    { name: 'Ira Sculpted Champagne Cocktail Ring', price: 1799, discountPercent: 0, fabric: 'Gold-Plated Brass & Citrine Quartz' },
    { name: 'Saira Heritage Maang Tikka & Passa', price: 2899, discountPercent: 20, fabric: '22k Gold-Plated Filigree' },
  ],
  { imagesPool: IMG.jewellery, sizes: ['One Size'], fabricDefault: '22k Gold-Plated Brass', careDefault: 'Avoid perfume & moisture. Store in velvet pouch.', prefix: 'JWL', basePrice: 1899 }
);

const footwear = buildCategoryProducts(
  'Footwear',
  [
    { name: 'Noor Champagne Zari Embellished Juttis', price: 3499, discountPercent: 15, image: IMG.footwear[0], isNewArrival: true, isFeatured: true, fabric: 'Pure Silk & Cushioned Leather Sole' },
    { name: 'Camille Minimalist Nude Block Mules', price: 3999, discountPercent: 10, fabric: 'Soft Nappa Leather' },
    { name: 'Aurelia Strappy Champagne Metallic Heels', price: 4499, discountPercent: 20, fabric: 'Metallic Lambskin' },
    { name: 'Riya Ivory Pearl Bridal Kolhapuris', price: 2999, discountPercent: 0, fabric: 'Handcrafted Leather & Pearls' },
    { name: 'Elena Pointed-Toe Satin Kitten Heels', price: 4299, discountPercent: 15, fabric: 'Duchess Satin' },
    { name: 'Zoya Braided Soft-Beige Slide Sandals', price: 2699, discountPercent: 0, fabric: 'Braided Vegan Leather' },
    { name: 'Sana Mirror-Work Festive Mojaris', price: 3299, discountPercent: 20, fabric: 'Raw Silk & Leather' },
  ],
  { imagesPool: IMG.footwear, sizes: ['36', '37', '38', '39', '40', '41'], fabricDefault: 'Cushioned Leather & Silk', careDefault: 'Brush gently with soft cloth. Keep dry.', prefix: 'FTW', basePrice: 2899 }
);

const accessories = buildCategoryProducts(
  'Accessories',
  [
    { name: 'Maison Hand-Rolled Champagne Silk Scarf', price: 2299, discountPercent: 15, isNewArrival: true, fabric: '100% Mulberry Twill Silk' },
    { name: 'Riviera Tortoiseshell Cat-Eye Sunglasses', price: 2899, discountPercent: 0, fabric: 'Italian Bio-Acetate & UV400 Lens' },
    { name: 'Celeste Pearl-Encrusted Velvet Headband', price: 1499, discountPercent: 20, fabric: 'Silk Velvet & Freshwater Pearls' },
    { name: 'Sienna Slim Champagne Leather Belt', price: 1999, discountPercent: 10, fabric: 'Full-Grain Leather & Brushed Brass' },
    { name: 'Aurelia Cashmere-Blend Travel Shawl', price: 4499, discountPercent: 15, fabric: '70% Pashmina Wool, 30% Silk' },
    { name: 'Noor Sculpted Brass Hair Claw & Pin Duo', price: 1299, discountPercent: 0, fabric: 'Recycled Brushed Brass' },
    { name: 'Elodie Printed Silk Twilly Hair Ribbon', price: 1199, discountPercent: 15, fabric: 'Pure Silk Satin' },
  ],
  { imagesPool: IMG.accessories, sizes: ['One Size'], fabricDefault: 'Mulberry Silk & Acetate', careDefault: 'Spot clean or dry clean silk items.', prefix: 'ACC', basePrice: 1499 }
);

const saleHighlights = buildCategoryProducts(
  'Sale Collection',
  [
    { name: 'Archive Champagne Pleated Evening Maxi', price: 10999, discountPercent: 30, fabric: 'Silk Chiffon' },
    { name: 'Seasonal Ivory Linen Cropped Blazer', price: 6999, discountPercent: 25, fabric: 'Belgian Linen' },
    { name: 'Limited Edition Zari Chanderi Dupatta', price: 3999, discountPercent: 30, sizes: ['Free Size'], fabric: 'Handloom Chanderi' },
    { name: 'Atelier Draped Mocha Jersey Gown', price: 8499, discountPercent: 25, fabric: 'Modal Silk Jersey' },
    { name: 'Signature Soft-Beige Crossbody Satchel', price: 5499, discountPercent: 30, sizes: ['One Size'], fabric: 'Pebbled Leather' },
    { name: 'Festive Rose-Gold Kundan Chandbalis', price: 2999, discountPercent: 25, sizes: ['One Size'], fabric: 'Gold-Plated Brass' },
    { name: 'Pastel Blush Embroidered Kurti Set', price: 4999, discountPercent: 30, fabric: 'Cotton Silk' },
    { name: 'Studio Ribbed Espresso Knit Co-ord', price: 5299, discountPercent: 25, fabric: 'Merino Blend' },
  ],
  {
    imagesPool: [IMG.dresses[2], IMG.western[2], IMG.ethnic[3], IMG.dresses[4], IMG.handbags[1], IMG.jewellery[1], IMG.kurti[2], IMG.coords[2]],
    fabricDefault: 'Atelier Archive Blend',
    careDefault: 'Dry clean recommended.',
    prefix: 'SAL',
    basePrice: 3999,
  }
);

export const initialProducts = [
  ...designerDresses,
  ...westernWear,
  ...ethnicWear,
  ...punjabiSuits,
  ...kurtiSets,
  ...coordSets,
  ...topsAndBlouses,
  ...handbags,
  ...jewellery,
  ...footwear,
  ...accessories,
  ...saleHighlights,
];

export const initialCoupons = [
  {
    code: 'MAA10',
    description: '10% privilege on your atelier order above ₹1,999',
    type: 'percentage',
    value: 10,
    minOrderAmount: 1999,
    maxDiscount: 2000,
    expiresAt: new Date(Date.now() + 180 * 86400000),
    usageLimit: 500,
    isActive: true,
  },
  {
    code: 'ATELIER500',
    description: 'Flat ₹500 off on orders above ₹4,999',
    type: 'fixed',
    value: 500,
    minOrderAmount: 4999,
    maxDiscount: 500,
    expiresAt: new Date(Date.now() + 180 * 86400000),
    usageLimit: 500,
    isActive: true,
  },
];
