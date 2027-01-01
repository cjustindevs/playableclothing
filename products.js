// The products of the store. Pictures are in images/shop, named after the product id.

const CLOTHING_SIZES = ["S", "M", "L", "XL"];
const SHOE_SIZES = ["7", "8", "9", "10", "11"];

const catalog = [
    {
        id: "cap", title: "Caps", brand: "PLAYABLE",
        description: "This cap completes your outfit with bold urban flair, breathable fabric, and adjustable fit, making it perfect for casual and active wear.",
        products: [
            ["Warehouse Cap", 150], ["Melancholy Cap", 129], ["Survival Cap", 129], ["Rust Cap", 129],
            ["Star Patch Cap", 129], ["Barbed Camo Cap", 129], ["Studded Trucker Cap", 129], ["Flame Cap", 129]
        ]
    },
    {
        id: "shirt", title: "Shirts", brand: "PLAYABLE", sizes: CLOTHING_SIZES,
        description: "This shirt blends high-quality cotton with expressive prints, offering day-long comfort and bold personality for those who dare to stand out.",
        products: [
            ["Bite Tee", 150], ["Spider Tee", 129], ["Fang Tee", 129], ["Desire Tee", 129],
            ["Red Star Tee", 150], ["Blur Tee", 129], ["Society Tee", 129], ["Metal Script Tee", 129],
            ["Bullet Tee", 150], ["Thorn Tee", 129], ["Rust Wash Tee", 129], ["Starlight Tee", 129]
        ]
    },
    {
        id: "jacket", title: "Jackets", brand: "PLAYABLE", sizes: CLOTHING_SIZES,
        description: "This jacket offers unmatched warmth, premium insulation, and timeless street-style appeal. It is crafted for all-weather comfort and durability with a sleek modern cut.",
        products: [
            ["Photo Patch Jacket", 150], ["Bolt Leather Jacket", 129], ["Blank Hoodie", 129], ["Washed Zip Hoodie", 129],
            ["Gothic Fleece Jacket", 150, true], ["Racing Jacket", 129, true], ["Leather Bomber", 129, true], ["Layered Hoodie", 129, true]
        ]
    },
    {
        id: "pants", title: "Pants", brand: "PLAYABLE", sizes: CLOTHING_SIZES,
        description: "This pair of pants merges rugged function with street-ready styling, providing both stretch mobility and durable construction.",
        products: [
            ["Burgundy Wash Denim", 150], ["Indigo Fade Denim", 129], ["Black Denim", 129], ["Sky Denim", 129],
            ["Moss Wash Denim", 129], ["Ash Denim", 129], ["Mud Wash Denim", 129], ["Shadow Denim", 129]
        ]
    },
    {
        id: "shoes", title: "Shoes", brand: "KILLWINNER", sizes: SHOE_SIZES,
        description: "This pair of shoes delivers next-level cushioning, standout sole traction, and a minimalist silhouette ideal for urban exploration or downtime.",
        products: [
            ["Star Low, Red", 150], ["Star Low, Yellow", 129], ["Star Low, Grey", 129], ["Star Low, Black and White", 129],
            ["Star Low, Cream and Pink", 129], ["Star Low, Violet and Mint", 129], ["Star Low, Black and Pink", 129], ["Star Low, Chain", 129]
        ]
    },
    {
        id: "accessory", title: "Accessories", brand: "UNKNWN",
        description: "This accessory adds detail-driven style and functional edge, designed to complement and elevate your outfit.",
        products: [
            ["Eight Ball Ring", 150], ["Red Oval Ring", 129], ["Red Charm Necklace", 129], ["Curb Chain Bracelet", 129],
            ["Barbed Wire Ring", 129], ["Cross Ring", 129], ["Falling Star Ring", 129], ["Liquid Ring", 129]
        ]
    }
].map(category => ({
    ...category,
    products: category.products.map(([name, price, isNew], i) => ({
        id: `${category.id}-${i + 1}`,
        category: category.id,
        brand: category.brand,
        name,
        price,
        isNew: Boolean(isNew),
        sizes: category.sizes,
        description: category.description,
        img: `images/shop/${category.id}-${i + 1}.webp`
    }))
}));

const puffer = {
    id: "puffer",
    category: "jacket",
    brand: "PLAYABLE Exclusive",
    name: "Puffer Jacket",
    price: 499,
    isNew: true,
    sizes: CLOTHING_SIZES,
    img: "images/shop/puffer.webp",
    description: "Stay warm and stylish with this puffer jacket, designed with a thick, insulated build to keep you cozy during colder days. It's perfect for both outdoor adventures and casual streetwear looks."
};

// The puffer also belongs to the jackets, as the last one.
catalog.find(category => category.id === "jacket").products.push(puffer);

const allProducts = catalog.flatMap(category => category.products);
