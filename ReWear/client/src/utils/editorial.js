// Editorial photos for the home page hero, the occasion tiles and the How it works banner.
// Fixed and all different, so no picture shows twice on the home page (listing photos only
// appear in the product grids below). Women for the women's looks, men for the men's.
// Source: Unsplash (https://unsplash.com/license: free to use, no permission needed).
// Swap a photo by changing its id: the part after "photo-" in an images.unsplash.com address.

const unsplash = (id, w, h) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=faces,top&q=75&auto=format`;

// `ratio` is height / width of the box the photo fills
export const editorialSrc = (photo, width, ratio) => unsplash(photo.id, width, Math.round(width * ratio));
export const editorialSrcSet = (photo, width, ratio) =>
  [1, 2].map((x) => `${unsplash(photo.id, width * x, Math.round(width * x * ratio))} ${width * x}w`).join(", ");

export const HERO_PHOTOS = [
  { id: "1721324807083-e9ddaa99310e", alt: "Bride in a pink and gold lehenga with kundan jewellery" },
  { id: "1619533394727-57d522857f89", alt: "Man in a black suit and sunglasses" },
];

export const OCCASION_PHOTOS = {
  wedding: { id: "1740674570259-a47d713a2976", alt: "Bride in a maroon velvet lehenga" },
  party: { id: "1640332650572-81f1adfaab6d", alt: "Man in a grey bandhgala-style jacket" },
  ethnic: { id: "1767775498862-d4740ce574ce", alt: "Man in a blue kurta and printed vest" },
  casual: { id: "1616002851413-ebcc9611139d", alt: "Man in a plaid shirt and jeans" },
  streetwear: { id: "1628030328071-538b251a4455", alt: "Man in a plaid hoodie and sneakers" },
  designer: { id: "1756483496894-6c4976202580", alt: "Woman in a golden embroidered designer gown" },
};
