// Menu links. The four styles have their own pages (/style/...).
// Everything else opens the smart search, so no menu link leads to an empty page.
const search = (text) => `/search?query=${encodeURIComponent(text)}`;

export const navLinks = [
  {
    id: "men",
    title: "Men",
    columns: [
      {
        title: "Topwear",
        links: [
          { name: "T-Shirts", href: "/style/men-tshirts" },
          { name: "Casual Shirts", href: search("shirt for men") },
          { name: "Hoodies & Sweaters", href: search("hoodie sweater for men") },
          { name: "Jackets", href: search("jacket for men") },
          { name: "Blazers & Suits", href: search("blazer suit for men") },
        ],
      },
      {
        title: "Indian & Festive Wear",
        links: [
          { name: "Kurtas", href: search("kurta for men") },
          { name: "All Ethnic", href: "/style/ethnic" },
        ],
      },
      {
        title: "Bottomwear",
        links: [
          { name: "Jeans", href: search("jeans for men") },
          { name: "Cargo & Trousers", href: search("pants for men") },
        ],
      },
      {
        title: "Footwear",
        links: [
          { name: "Sneakers", href: search("sneakers") },
          { name: "Loafers", href: search("loafers for men") },
        ],
      },
    ],
  },
  {
    id: "women",
    title: "Women",
    columns: [
      {
        title: "Indian & Fusion Wear",
        links: [
          { name: "Kurtas & Suits", href: search("kurta for women") },
          { name: "Sarees", href: search("saree") },
          { name: "All Ethnic", href: "/style/ethnic" },
        ],
      },
      {
        title: "Western Wear",
        links: [
          { name: "Tops", href: "/style/women-tops" },
          { name: "Sweaters & Coats", href: search("sweater coat for women") },
          { name: "Jeans", href: search("jeans for women") },
          { name: "Jackets & Coats", href: search("jacket for women") },
        ],
      },
      {
        title: "Party & Formal",
        links: [
          { name: "Gowns & Dresses", href: search("gown dress for women") },
          { name: "All Formals", href: "/style/formals" },
        ],
      },
    ],
  },
  {
    id: "kids",
    title: "Kids",
    columns: [
      {
        title: "Kids Clothing",
        links: [{ name: "All Kids Wear", href: search("kids") }],
      },
    ],
  },
  { id: "old-money", title: "Old Money", href: "/style/old-money" },
  { id: "streetwear", title: "Streetwear", href: "/style/streetwear" },
  { id: "jarvis", title: "Jarvis AI", href: "/jarvis" },
];
