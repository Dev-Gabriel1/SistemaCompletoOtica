export interface Product {
    id: string;
    name: string;
    category: "sol" | "grau" | "lentes";
    price: number;
    image: string;
    isNew?: boolean;
    description: string;
    // New fields for Product Page
    images: string[];
    benefits: string[];
    reviews: { id: string; user: string; rating: number; comment: string }[];
    variants: { color: string; hex: string }[];
    // New fields for filtering
    gender: "masculino" | "feminino" | "unissex";
    material: "acetato" | "metal" | "misto" | "injetado";
    shape: "quadrado" | "redondo" | "gatinho" | "aviador" | "retangular";
    color: "preto" | "tartaruga" | "dourado" | "prata" | "transparente" | "colorido";
    salesCount: number; // For "Mais vendidos"
    createdAt: string; // For "Novidades"
}

export const PRODUCTS: Product[] = [
    {
        id: "1",
        name: "Armação Cat Eye Luxury",
        category: "grau",
        price: 1290.00,
        image: "/placeholder-glasses.jpg",
        images: ["/placeholder-glasses.jpg", "/placeholder-side.jpg", "/placeholder-face.jpg"],
        isNew: true,
        description: "Design clássico com toque moderno (Gatinho).",
        gender: "feminino",
        material: "acetato",
        shape: "gatinho",
        color: "preto",
        salesCount: 150,
        createdAt: "2024-01-15",
        benefits: [
            "Ideal para rostos ovais e redondos",
            "Acetato italiano de alta durabilidade",
            "Leveza: Pesa apenas 18g"
        ],
        reviews: [
            { id: "1", user: "Ana C.", rating: 5, comment: "Simplesmente perfeito! Super leve e estiloso." },
            { id: "2", user: "Mariana S.", rating: 5, comment: "Chegou em 2 dias. A embalagem é um luxo." }
        ],
        variants: [
            { color: "Preto", hex: "#000000" },
            { color: "Tartaruga", hex: "#5C4033" }
        ]
    },
    {
        id: "2",
        name: "Solar Aviador Gold",
        category: "sol",
        price: 890.00,
        image: "/placeholder-glasses.jpg",
        images: ["/placeholder-glasses.jpg"],
        isNew: false,
        description: "Proteção UV400 com armação banhada a ouro.",
        gender: "unissex",
        material: "metal",
        shape: "aviador",
        color: "dourado",
        salesCount: 300,
        createdAt: "2023-11-20",
        benefits: ["Proteção UV400", "Lentes polarizadas", "Design atemporal"],
        reviews: [],
        variants: [{ color: "Dourado", hex: "#D4AF37" }]
    },
    {
        id: "3",
        name: "Quadrado Minimalist",
        category: "grau",
        price: 950.00,
        image: "/placeholder-glasses.jpg",
        images: ["/placeholder-glasses.jpg"],
        description: "Leveza e resistência em acetato premium.",
        gender: "masculino",
        material: "acetato",
        shape: "quadrado",
        color: "tartaruga",
        salesCount: 50,
        createdAt: "2024-01-10",
        benefits: ["Acetato premium", "Hipoalergênico", "Alta resistência"],
        reviews: [],
        variants: [{ color: "Tartaruga", hex: "#5C4033" }]
    },
    {
        id: "4",
        name: "Round Vintage",
        category: "sol",
        price: 780.00,
        image: "/placeholder-glasses.jpg",
        images: ["/placeholder-glasses.jpg"],
        description: "Estilo retrô para personalidades marcantes.",
        gender: "unissex",
        material: "metal",
        shape: "redondo",
        color: "prata",
        salesCount: 120,
        createdAt: "2023-12-05",
        benefits: ["Estilo vintage", "Leve e confortável", "Proteção solar total"],
        reviews: [],
        variants: [{ color: "Prata", hex: "#C0C0C0" }]
    },
    {
        id: "5",
        name: "Retangular Titanium",
        category: "grau",
        price: 1500.00,
        image: "/placeholder-glasses.jpg",
        images: ["/placeholder-glasses.jpg"],
        description: "Ultra leve e resistente, feito em titânio.",
        gender: "masculino",
        material: "metal",
        shape: "retangular",
        color: "preto",
        salesCount: 80,
        createdAt: "2024-02-01",
        benefits: ["Titânio puro", "Indestrutível", "Peso pena"],
        reviews: [],
        variants: [{ color: "Preto", hex: "#000000" }]
    },
    {
        id: "6",
        name: "Lente Blue Protect",
        category: "lentes",
        price: 450.00,
        image: "/placeholder-lens.jpg",
        images: ["/placeholder-lens.jpg"],
        description: "Filtro de luz azul para proteção digital.",
        gender: "unissex",
        material: "misto",
        shape: "retangular", // Irrelevant for lenses but needed for types
        color: "transparente",
        salesCount: 500,
        createdAt: "2023-01-01",
        benefits: ["Filtro Luz Azul", "Antirreflexo", "Garantia de 1 ano"],
        reviews: [],
        variants: []
    },
];
