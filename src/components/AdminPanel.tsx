import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { CURRENCIES, CurrencyCode } from "../lib/currency";
import { Product, Category, ProductVariant } from "../types";
import {
  Users,
  Package,
  FileText,
  Settings,
  ShieldCheck,
  RefreshCw,
  Database,
  Search,
  Check,
  TrendingUp,
  AlertCircle,
  Tag,
  LogOut,
  Sliders,
  Plus,
  Trash2,
  Percent,
  Layers,
  ShoppingBag,
  X,
  CheckCircle,
  MapPin,
  Sparkles,
  DollarSign,
  Eye,
  EyeOff,
  ChevronDown,
  Edit2,
  Globe,
  Image,
  ArrowUp,
  ArrowDown,
  ChevronUp,
  Copy,
  Star,
  Download
} from "lucide-react";
import { ImageUploader } from "./ImageUploader";

interface AdminPanelProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  storeSettings: any;
  setStoreSettings: any;
}

interface PromoCode {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minSpend?: number;
  active: boolean;
  usageCount: number;
}

const INITIAL_PROMO_CODES: PromoCode[] = [
  {
    code: "KEVICIO10",
    discountType: "percentage",
    discountValue: 10,
    minSpend: 50,
    active: true,
    usageCount: 12
  },
  {
    code: "ARCHIVE20",
    discountType: "percentage",
    discountValue: 20,
    minSpend: 100,
    active: true,
    usageCount: 4
  },
  {
    code: "WELCOME50",
    discountType: "fixed",
    discountValue: 50,
    minSpend: 300,
    active: false,
    usageCount: 0
  }
];

export default function AdminPanel({
  products,
  setProducts,
  categories,
  setCategories,
  storeSettings,
  setStoreSettings
}: AdminPanelProps) {
  const { profile, simulatedUsers, setSimulatedUsers, updateUserRole, signOut } = useAuth();
  const { activeCurrency, setActiveCurrency, formatPrice } = useCurrency();

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
  };

  const location = useLocation();
  const navigate = useNavigate();

  // Sync activeTab with URL path
  const pathParts = location.pathname.split("/");
  const subRoute = pathParts[2] || "overview";
  const activeTab = ["overview", "products", "categories", "orders", "customers", "promotions", "settings", "system", "homepage"].includes(subRoute)
    ? subRoute as any
    : "overview";

  const setActiveTab = (tab: string) => {
    if (tab === "overview") {
      navigate("/admin");
    } else {
      navigate(`/admin/${tab}`);
    }
  };


  // Search/Filters
  const [userSearch, setUserSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<"All" | "Pendiente" | "En Camino" | "Entregado">("All");

  // Persistent Orders State
  const [orders, setOrders] = useState<any[]>(() => {
    const initialOrders = [
      {
        id: "ORD-9482",
        customer: "Sofía Martínez",
        email: "sofia@correo.com",
        items: "Abrigo Lana Italiana (S) x1",
        total: 420.0,
        status: "Entregado",
        date: "2026-06-28",
        address: "Av. Alvear 1920, Recoleta, CABA"
      },
      {
        id: "ORD-9481",
        customer: "Alejandro Ruiz",
        email: "ale.ruiz@hotmail.com",
        items: "Denim Selvedge Años 90 (M) x1, Camiseta Pesada Negra (L) x1",
        total: 215.0,
        status: "En Camino",
        date: "2026-06-29",
        address: "Calle Serrano 45, Madrid, España"
      },
      {
        id: "ORD-9480",
        customer: "Lucía Fernández",
        email: "lucia.f@gmail.com",
        items: "Aviadora de Pelo Años 80 (M) x1",
        total: 750.0,
        status: "Pendiente",
        date: "2026-06-30",
        address: "Av. del Libertador 3200, Palermo, CABA"
      }
    ];
    const saved = localStorage.getItem("keVICIO_admin_orders");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialOrders;
      }
    }
    localStorage.setItem("keVICIO_admin_orders", JSON.stringify(initialOrders));
    return initialOrders;
  });

  // Persistent Promotions State
  const [promotions, setPromotions] = useState<PromoCode[]>(() => {
    const saved = localStorage.getItem("keVICIO_admin_promotions");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PROMO_CODES;
      }
    }
    localStorage.setItem("keVICIO_admin_promotions", JSON.stringify(INITIAL_PROMO_CODES));
    return INITIAL_PROMO_CODES;
  });

  // Modal / Form States
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any | null>(null);

  // Form Fields: Product
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodDiscount, setProdDiscount] = useState("");
  const [prodCategory, setProdCategory] = useState("");
  const [prodImage, setProdImage] = useState("");
  const [prodHoverImage, setProdHoverImage] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodSizes, setProdSizes] = useState<string[]>(["S", "M", "L"]);
  const [prodIsNew, setProdIsNew] = useState(true);
  const [prodIsSale, setProdIsSale] = useState(false);

  // New fields for Product CRUD
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodColors, setProdColors] = useState<string[]>(["Negro", "Blanco", "Gris"]);
  const [prodVariants, setProdVariants] = useState<ProductVariant[]>([]);
  const [prodSEOTitle, setProdSEOTitle] = useState("");
  const [prodSEODesc, setProdSEODesc] = useState("");
  const [prodSEOSlug, setProdSEOSlug] = useState("");
  const [prodStock, setProdStock] = useState<string>("10");
  const [prodSKU, setProdSKU] = useState<string>("");
  const [prodBarcode, setProdBarcode] = useState<string>("");

  // Homepage & Visibility Settings state
  const [prodHomepagePosition, setProdHomepagePosition] = useState<string>("Recommended Products");
  const [prodSeason, setProdSeason] = useState<string>("All Seasons");
  const [prodDisplayPriority, setProdDisplayPriority] = useState<string>("10");
  const [prodVisibleInStore, setProdVisibleInStore] = useState<boolean>(true);
  const [prodVisibleOnHomepage, setProdVisibleOnHomepage] = useState<boolean>(true);
  const [prodVisibleInSearch, setProdVisibleInSearch] = useState<boolean>(true);
  const [prodShowInCollections, setProdShowInCollections] = useState<boolean>(true);

  // Form Fields: Category
  const [catId, setCatId] = useState("");
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");

  // Form Fields: Coupon
  const [promoCodeText, setPromoCodeText] = useState("");
  const [promoType, setPromoType] = useState<"percentage" | "fixed">("percentage");
  const [promoVal, setPromoVal] = useState("");
  const [promoMinSpend, setPromoMinSpend] = useState("");

  // Form Fields: Customer
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custRole, setCustRole] = useState<UserRole>("Cliente");

  // Filtered lists
  const filteredUsers = simulatedUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  // Advanced Product Filters & Selection
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterSeason, setFilterSeason] = useState<string>("");
  const [filterStockStatus, setFilterStockStatus] = useState<string>("all"); // all, in_stock, out_of_stock, low_stock
  const [filterFeatured, setFilterFeatured] = useState<string>("all"); // all, featured, regular
  const [filterOnSale, setFilterOnSale] = useState<string>("all"); // all, on_sale, regular
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  // Individual Actions
  const handleUpdateStock = (productId: string, newStock: number) => {
    const updated = products.map((p) => {
      if (p.id === productId) {
        return { ...p, stock: newStock };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
  };

  const handleDuplicateProduct = (p: Product) => {
    const newId = (Date.now() + Math.floor(Math.random() * 1000)).toString();
    const duplicated: Product = {
      ...p,
      id: newId,
      name: `${p.name} (Copia)`,
      sku: p.sku ? `${p.sku}-COPIA` : `KEV-${newId}`,
      isNew: true,
      visibleInStore: true
    };
    const updated = [duplicated, ...products];
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
  };

  const handleToggleVisibility = (productId: string) => {
    const updated = products.map((p) => {
      if (p.id === productId) {
        return { ...p, visibleInStore: p.visibleInStore === false ? true : false };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
  };

  const handleToggleFeatured = (productId: string) => {
    const updated = products.map((p) => {
      if (p.id === productId) {
        const currentlyFeatured = !!(p.isFeatured || p.homepagePosition === "Featured Products");
        return {
          ...p,
          isFeatured: !currentlyFeatured,
          homepagePosition: !currentlyFeatured ? "Featured Products" : "Recommended Products"
        };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
  };

  // Bulk Actions
  const handleBulkDelete = () => {
    if (selectedProductIds.length === 0) return;
    if (confirm(`¿Estás seguro de que deseas eliminar permanentemente los ${selectedProductIds.length} productos seleccionados?`)) {
      const updated = products.filter((p) => !selectedProductIds.includes(p.id));
      setProducts(updated);
      localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
      setSelectedProductIds([]);
    }
  };

  const handleBulkChangeCategory = (newCat: string) => {
    if (selectedProductIds.length === 0 || !newCat) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return { ...p, category: newCat };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkChangeSeason = (newSeason: string) => {
    if (selectedProductIds.length === 0 || !newSeason) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return { ...p, season: newSeason };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkEnablePromotion = () => {
    if (selectedProductIds.length === 0) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return {
          ...p,
          isSale: true,
          discountPrice: Math.round(p.price * 0.75)
        };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkDisablePromotion = () => {
    if (selectedProductIds.length === 0) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return { ...p, isSale: false, discountPrice: undefined };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkHide = () => {
    if (selectedProductIds.length === 0) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return { ...p, visibleInStore: false };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkPublish = () => {
    if (selectedProductIds.length === 0) return;
    const updated = products.map((p) => {
      if (selectedProductIds.includes(p.id)) {
        return { ...p, visibleInStore: true };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setSelectedProductIds([]);
  };

  const handleBulkExport = () => {
    if (selectedProductIds.length === 0) {
      alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
      return;
    }
    const productsToExport = products.filter(p => selectedProductIds.includes(p.id));

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(productsToExport, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `productos_keVICIO_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const toggleSelectProduct = (productId: string) => {
    setSelectedProductIds(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const filteredProductsList = products.filter((p) => {
    // 1. Search text (name, sku, category)
    const searchLower = productSearch.toLowerCase().trim();
    const nameMatch = p.name.toLowerCase().includes(searchLower);
    const categoryMatch = p.category.toLowerCase().includes(searchLower);
    const skuMatch = p.sku ? p.sku.toLowerCase().includes(searchLower) : false;

    if (searchLower && !nameMatch && !categoryMatch && !skuMatch) {
      return false;
    }

    // 2. Category / Collection filter
    if (filterCategory && p.category !== filterCategory) {
      return false;
    }

    // 3. Season filter
    if (filterSeason && p.season !== filterSeason) {
      return false;
    }

    // 4. Stock status filter
    const stockVal = p.stock !== undefined ? p.stock : 10;
    if (filterStockStatus === "in_stock" && stockVal <= 0) {
      return false;
    }
    if (filterStockStatus === "out_of_stock" && stockVal > 0) {
      return false;
    }
    if (filterStockStatus === "low_stock" && (stockVal <= 0 || stockVal > 5)) {
      return false;
    }

    // 5. Featured status filter
    const isProductFeatured = !!(p.isFeatured || p.isNew || p.homepagePosition === "Featured Products");
    if (filterFeatured === "featured" && !isProductFeatured) {
      return false;
    }
    if (filterFeatured === "regular" && isProductFeatured) {
      return false;
    }

    // 6. Sale status filter
    if (filterOnSale === "on_sale" && !p.isSale) {
      return false;
    }
    if (filterOnSale === "regular" && p.isSale) {
      return false;
    }

    return true;
  });

  const filteredOrdersList = orders.filter((o) => {
    if (orderFilter === "All") return true;
    return o.status === orderFilter;
  });

  // Stats Calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === "Pendiente").length;
  const inTransitOrders = orders.filter((o) => o.status === "En Camino").length;
  const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  // Compute Total Spent for each user item
  const computeUserSpent = (email: string) => {
    return orders
      .filter((o) => o.email.toLowerCase() === email.toLowerCase())
      .reduce((sum, o) => sum + o.total, 0);
  };

  // ACTIONS: Products
  const handleToggleSale = (prodId: string) => {
    const updated = products.map((p) => {
      if (p.id === prodId) {
        const nextIsSale = !p.isSale;
        return {
          ...p,
          isSale: nextIsSale,
          discountPrice: nextIsSale ? Math.round(p.price * 0.75) : undefined
        };
      }
      return p;
    });
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
  };

  const handleDeleteProduct = (prodId: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este artículo del catálogo permanentemente?")) {
      const updated = products.filter((p) => p.id !== prodId);
      setProducts(updated);
      localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    }
  };

  const handleOpenAddProduct = () => {
    setProdName("");
    setProdPrice("");
    setProdDiscount("");
    setProdCategory(categories[0]?.id || "Remeras");
    setProdImage("");
    setProdHoverImage("");
    setProdDesc("");
    setProdSizes(["S", "M", "L"]);
    setProdIsNew(true);
    setProdIsSale(false);

    // Reset new fields
    setProdImages([]);
    setProdColors(["Negro", "Blanco", "Gris"]);
    setProdSEOTitle("");
    setProdSEODesc("");
    setProdSEOSlug("");
    setProdStock("10");
    setProdSKU(`KEV-${Math.floor(100000 + Math.random() * 900000)}`);
    setProdBarcode("");

    // Reset homepage placement & visibility
    setProdHomepagePosition("Recommended Products");
    setProdSeason("All Seasons");
    setProdDisplayPriority("10");
    setProdVisibleInStore(true);
    setProdVisibleOnHomepage(true);
    setProdVisibleInSearch(true);
    setProdShowInCollections(true);

    // Initial variants list
    const initialVariants: ProductVariant[] = [];
    let idx = 1;
    ["S", "M", "L"].forEach(size => {
      ["Negro", "Blanco", "Gris"].forEach(color => {
        initialVariants.push({
          id: `new-${Date.now()}-${idx++}`,
          size,
          color,
          stock: 10
        });
      });
    });
    setProdVariants(initialVariants);

    setIsAddProductOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice) return;

    const slug = prodSEOSlug.trim() || prodName.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const newProduct: Product = {
      id: Date.now().toString(),
      name: prodName,
      price: parseFloat(prodPrice),
      discountPrice: prodIsSale && prodDiscount ? parseFloat(prodDiscount) : undefined,
      category: prodCategory,
      image: prodImages[0] || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800",
      hoverImage: prodImages[1] || prodImages[0] || "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=800",
      description: prodDesc || "Prenda de archivo exclusiva de edición limitada.",
      isNew: prodIsNew,
      isSale: prodIsSale,
      sizeAvailable: prodSizes.length > 0 ? prodSizes : ["XS", "S", "M", "L", "XL"],
      images: prodImages,
      colorsAvailable: prodColors.length > 0 ? prodColors : ["Negro", "Blanco", "Gris"],
      variants: prodVariants.length > 0 ? prodVariants : [],
      seo: {
        metaTitle: prodSEOTitle.trim() || `${prodName} - Prenda de Archivo | KeVICIO`,
        metaDescription: prodSEODesc.trim() || prodDesc.substring(0, 155) || "Prenda de archivo exclusiva de edición limitada.",
        slug: slug
      },
      stock: parseInt(prodStock) || 0,
      sku: prodSKU || `KEV-${Date.now()}`,
      barcode: prodBarcode || undefined,
      homepagePosition: prodHomepagePosition,
      season: prodSeason,
      displayPriority: parseInt(prodDisplayPriority) || 10,
      visibleInStore: prodVisibleInStore,
      visibleOnHomepage: prodVisibleOnHomepage,
      visibleInSearch: prodVisibleInSearch,
      showInCollections: prodShowInCollections
    };

    const updated = [newProduct, ...products];
    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setIsAddProductOpen(false);
  };

  const handleOpenEditProduct = (p: Product) => {
    setSelectedProduct(p);
    setProdName(p.name);
    setProdPrice(p.price.toString());
    setProdDiscount(p.discountPrice ? p.discountPrice.toString() : "");
    setProdCategory(p.category);
    setProdImage(p.image);
    setProdHoverImage(p.hoverImage);
    setProdDesc(p.description);
    setProdSizes(p.sizeAvailable);
    setProdIsNew(!!p.isNew);
    setProdIsSale(!!p.isSale);

    // Load new fields
    setProdImages(p.images && p.images.length > 0 ? p.images : [p.image, p.hoverImage].filter(Boolean));
    setProdColors(p.colorsAvailable && p.colorsAvailable.length > 0 ? p.colorsAvailable : ["Negro", "Blanco", "Gris"]);
    setProdVariants(p.variants && p.variants.length > 0 ? p.variants : []);
    setProdSEOTitle(p.seo?.metaTitle || "");
    setProdSEODesc(p.seo?.metaDescription || "");
    setProdSEOSlug(p.seo?.slug || "");
    
    // Inventory fields
    setProdStock(p.stock ? p.stock.toString() : "10");
    setProdSKU(p.sku || `KEV-${p.id}`);
    setProdBarcode(p.barcode || "");

    // Load homepage and visibility fields
    setProdHomepagePosition(p.homepagePosition || "Recommended Products");
    setProdSeason(p.season || "All Seasons");
    setProdDisplayPriority(p.displayPriority !== undefined ? p.displayPriority.toString() : "10");
    setProdVisibleInStore(p.visibleInStore !== false);
    setProdVisibleOnHomepage(p.visibleOnHomepage !== false);
    setProdVisibleInSearch(p.visibleInSearch !== false);
    setProdShowInCollections(p.showInCollections !== false);

    setIsEditProductOpen(true);
  };

  const handleUpdateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const slug = prodSEOSlug.trim() || prodName.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const updated = products.map((p) => {
      if (p.id === selectedProduct.id) {
        return {
          ...p,
          name: prodName,
          price: parseFloat(prodPrice),
          discountPrice: prodIsSale && prodDiscount ? parseFloat(prodDiscount) : undefined,
          category: prodCategory,
          image: prodImages[0] || p.image,
          hoverImage: prodImages[1] || prodImages[0] || p.hoverImage,
          description: prodDesc,
          isNew: prodIsNew,
          isSale: prodIsSale,
          sizeAvailable: prodSizes,
          images: prodImages,
          colorsAvailable: prodColors.length > 0 ? prodColors : ["Negro", "Blanco", "Gris"],
          variants: prodVariants,
          seo: {
            metaTitle: prodSEOTitle.trim() || `${prodName} - Prenda de Archivo | KeVICIO`,
            metaDescription: prodSEODesc.trim() || prodDesc.substring(0, 155) || "Prenda de archivo exclusiva de edición limitada.",
            slug: slug
          },
          stock: parseInt(prodStock) || 0,
          sku: prodSKU || `KEV-${p.id}`,
          barcode: prodBarcode || undefined,
          homepagePosition: prodHomepagePosition,
          season: prodSeason,
          displayPriority: parseInt(prodDisplayPriority) || 10,
          visibleInStore: prodVisibleInStore,
          visibleOnHomepage: prodVisibleOnHomepage,
          visibleInSearch: prodVisibleInSearch,
          showInCollections: prodShowInCollections
        };
      }
      return p;
    });

    setProducts(updated);
    localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
    setIsEditProductOpen(false);
    setSelectedProduct(null);
  };

  const handleSizeToggle = (size: string) => {
    setProdSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Expanded Product helpers for image list, colors, and variants
  const handleAddImageUrl = () => {
    setProdImages((prev) => [...prev, ""]);
  };

  const handleRemoveImageUrl = (index: number) => {
    setProdImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleImageChange = (index: number, val: string) => {
    setProdImages((prev) => {
      const copy = [...prev];
      copy[index] = val;
      return copy;
    });
  };

  const handleAddColor = (color: string) => {
    const trimmed = color.trim();
    if (trimmed && !prodColors.includes(trimmed)) {
      setProdColors((prev) => [...prev, trimmed]);
    }
  };

  const handleRemoveColor = (color: string) => {
    setProdColors((prev) => prev.filter((c) => c !== color));
  };

  const handleAddVariant = () => {
    const size = prodSizes[0] || "S";
    const color = prodColors[0] || "Negro";
    setProdVariants((prev) => [
      ...prev,
      {
        id: `variant-manual-${Date.now()}-${prev.length}`,
        size,
        color,
        stock: 10
      }
    ]);
  };

  const handleRemoveVariant = (id: string) => {
    setProdVariants((prev) => prev.filter((v) => v.id !== id));
  };

  const handleVariantChange = (id: string, field: "size" | "color" | "stock", val: any) => {
    setProdVariants((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return {
            ...v,
            [field]: field === "stock" ? parseInt(val) || 0 : val
          };
        }
        return v;
      })
    );
  };

  const handleAutoGenerateVariants = () => {
    if (prodSizes.length === 0 || prodColors.length === 0) {
      alert("Por favor selecciona al menos un talle y un color disponible antes de autogenerar.");
      return;
    }
    const generated: ProductVariant[] = [];
    let idx = 1;
    prodSizes.forEach((size) => {
      prodColors.forEach((color) => {
        generated.push({
          id: `gen-${Date.now()}-${idx++}`,
          size,
          color,
          stock: 10
        });
      });
    });
    setProdVariants(generated);
  };

  // ACTIONS: Categories
  const handleOpenAddCategory = () => {
    setCatId("");
    setCatName("");
    setCatDesc("");
    setCatImage("https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800");
    setIsAddCategoryOpen(true);
  };

  const handleSaveCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName || !catId) return;

    const newCat: Category = {
      id: catId.trim(),
      name: catName,
      description: catDesc,
      image: catImage || "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800"
    };

    const updated = [...categories, newCat];
    setCategories(updated);
    localStorage.setItem("keVICIO_admin_categories", JSON.stringify(updated));
    setIsAddCategoryOpen(false);
  };

  const handleOpenEditCategory = (cat: Category) => {
    setSelectedCategory(cat);
    setCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatImage(cat.image);
    setIsEditCategoryOpen(true);
  };

  const handleUpdateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;

    const updated = categories.map((cat) => {
      if (cat.id === selectedCategory.id) {
        return {
          ...cat,
          name: catName,
          description: catDesc,
          image: catImage
        };
      }
      return cat;
    });

    setCategories(updated);
    localStorage.setItem("keVICIO_admin_categories", JSON.stringify(updated));
    setIsEditCategoryOpen(false);
    setSelectedCategory(null);
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta colección? Los artículos asociados no se eliminarán pero perderán su filtro.")) {
      const updated = categories.filter((c) => c.id !== id);
      setCategories(updated);
      localStorage.setItem("keVICIO_admin_categories", JSON.stringify(updated));
    }
  };

  // ACTIONS: Orders
  const handleUpdateOrderStatus = (orderId: string, nextStatus: string) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
    setOrders(updated);
    localStorage.setItem("keVICIO_admin_orders", JSON.stringify(updated));
    if (selectedOrderDetails?.id === orderId) {
      setSelectedOrderDetails((prev: any) => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  const handleSimulateOrder = () => {
    // Pick random simulated user
    const randomUser = simulatedUsers[Math.floor(Math.random() * simulatedUsers.length)] || {
      name: "Mateo Silva",
      email: "mateo@correo.com"
    };
    // Pick random product
    const randomProd = products[Math.floor(Math.random() * products.length)] || {
      name: "Jersey de Lana Heritage",
      price: 340,
      sizeAvailable: ["M"]
    };
    const randomSize = randomProd.sizeAvailable[Math.floor(Math.random() * randomProd.sizeAvailable.length)] || "M";

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const randomCities = ["Buenos Aires", "Madrid", "Barcelona", "Milán", "Santiago", "Bogotá"];
    const randomStreets = ["Gran Vía 12", "Alcalá 104", "Av. Santa Fe 3400", "Palermo Viejo 42", "Via Torino 8"];
    const address = `${randomStreets[Math.floor(Math.random() * randomStreets.length)]}, ${
      randomCities[Math.floor(Math.random() * randomCities.length)]
    }`;

    const newOrder = {
      id: orderId,
      customer: randomUser.name,
      email: randomUser.email,
      items: `${randomProd.name} (${randomSize}) x1`,
      total: randomProd.price,
      status: "Pendiente",
      date: new Date().toISOString().split("T")[0],
      address: address
    };

    const updated = [newOrder, ...orders];
    setOrders(updated);
    localStorage.setItem("keVICIO_admin_orders", JSON.stringify(updated));
  };

  // ACTIONS: CRM Customers
  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custEmail) return;

    const newCust = {
      id: `sim-${Date.now()}`,
      name: custName,
      email: custEmail,
      role: custRole,
      createdAt: new Date().toISOString()
    };

    const updated = [newCust, ...simulatedUsers];
    setSimulatedUsers(updated);
    setIsAddCustomerOpen(false);
  };

  // ACTIONS: Promotions
  const handleTogglePromo = (code: string) => {
    const updated = promotions.map((p) => (p.code === code ? { ...p, active: !p.active } : p));
    setPromotions(updated);
    localStorage.setItem("keVICIO_admin_promotions", JSON.stringify(updated));
  };

  const handleDeletePromo = (code: string) => {
    if (confirm(`¿Eliminar código promocional ${code}?`)) {
      const updated = promotions.filter((p) => p.code !== code);
      setPromotions(updated);
      localStorage.setItem("keVICIO_admin_promotions", JSON.stringify(updated));
    }
  };

  const handleSavePromoCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeText || !promoVal) return;

    const newPromo: PromoCode = {
      code: promoCodeText.trim().toUpperCase(),
      discountType: promoType,
      discountValue: parseFloat(promoVal),
      minSpend: promoMinSpend ? parseFloat(promoMinSpend) : undefined,
      active: true,
      usageCount: 0
    };

    const updated = [...promotions, newPromo];
    setPromotions(updated);
    localStorage.setItem("keVICIO_admin_promotions", JSON.stringify(updated));
    setIsAddCouponOpen(false);
  };

  // ACTIONS: Settings
  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("keVICIO_admin_settings", JSON.stringify(storeSettings));
    alert("Ajustes guardados de forma impecable. Los cambios ya son visibles en la interfaz de la tienda.");
  };

  const handleRestoreDefaultSettings = () => {
    const defaults = {
      storeName: "KeVICIO Store",
      announcement: "Envíos de cortesía a todo el país • 3 y 6 Cuotas Sin Interés",
      showAnnouncement: true,
      freeShippingLimit: 200,
      currency: "€",
      maintenanceMode: false
    };
    setStoreSettings(defaults);
    localStorage.setItem("keVICIO_admin_settings", JSON.stringify(defaults));
  };

  const handleUpdateSetting = (key: string, value: any) => {
    setStoreSettings((prev: any) => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="w-full bg-[#fbf9f8] border border-[#c4c7c7] text-charcoal shadow-sm overflow-hidden rounded-xs md:grid md:grid-cols-[240px_1fr] divide-x divide-[#c4c7c7]">
      {/* LEFT SIDEBAR: Navigation list */}
      <aside className="bg-charcoal text-cream flex flex-col justify-between">
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-cream/10">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1 bg-cream/15 rounded-xs text-cream flex items-center justify-center">
                <ShieldCheck size={14} />
              </span>
              <span className="font-sans text-[8px] tracking-[0.25em] uppercase font-bold text-cream/60">
                Shopify Archivo Core
              </span>
            </div>
            <h2 className="font-serif text-2xl italic tracking-wide text-cream">
              {storeSettings.storeName}
            </h2>
            <div className="mt-2 text-[10px] font-sans text-cream/50 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              <span>Admin Panel</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex flex-col gap-1.5">
            {[
              { id: "overview", label: "Dashboard", icon: <TrendingUp size={14} /> },
              { id: "products", label: "Inventario", icon: <Package size={14} /> },
              { id: "categories", label: "Colecciones", icon: <Layers size={14} /> },
              { id: "orders", label: "Fulfillment / Pedidos", icon: <FileText size={14} /> },
              { id: "customers", label: "CRM / Clientes", icon: <Users size={14} /> },
              { id: "promotions", label: "Promociones", icon: <Percent size={14} /> },
              { id: "settings", label: "Ajustes Tienda", icon: <Settings size={14} /> },
              { id: "homepage", label: "Diseño Portada", icon: <Sliders size={14} /> },
              { id: "system", label: "Diagnóstico", icon: <Database size={14} /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 font-sans text-xs tracking-wider uppercase transition-all cursor-pointer rounded-xs text-left ${
                  activeTab === tab.id
                    ? "bg-cream text-charcoal font-semibold"
                    : "text-cream/70 hover:text-cream hover:bg-cream/10"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Profile info on bottom */}
        <div className="p-4 border-t border-cream/10 bg-black/10 flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-[9px] text-cream/50 tracking-widest uppercase">Operador</span>
            <span className="font-sans text-xs font-medium text-cream truncate">{profile?.name}</span>
            <span className="font-sans text-[10px] text-[#e27373] uppercase tracking-wider font-semibold">
              {profile?.role}
            </span>
          </div>
          <button
            onClick={signOut}
            className="w-full mt-2 flex items-center justify-center gap-1.5 bg-cream/10 hover:bg-cream text-cream hover:text-charcoal font-sans text-[8px] font-bold tracking-widest uppercase py-2 transition-all cursor-pointer border border-cream/20"
          >
            <LogOut size={10} />
            Salir del Sistema
          </button>
        </div>
      </aside>

      {/* RIGHT WORKSPACE: Content screens */}
      <main className="flex flex-col min-h-[600px] bg-cream">
        {/* Workspace Topbar */}
        <div className="p-6 border-b border-[#c4c7c7] bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="font-sans text-[8px] tracking-[0.2em] text-muted-gray uppercase font-bold">
              Estudio de Control • {activeTab}
            </span>
            <h1 className="font-serif text-2xl italic capitalize text-charcoal mt-0.5">
              {activeTab === "overview" && "Resumen General de Operaciones"}
              {activeTab === "products" && "Inventario de Prendas de Archivo"}
              {activeTab === "categories" && "Gestor de Colecciones & Secciones"}
              {activeTab === "orders" && "Despacho Sastreado & Envíos"}
              {activeTab === "customers" && "CRM de Clientes & Roles"}
              {activeTab === "promotions" && "Códigos de Descuento & Promociones"}
              {activeTab === "settings" && "Configuración Estructural del Shop"}
              {activeTab === "homepage" && "Personalización y Diseño de Portada"}
              {activeTab === "system" && "Diagnóstico & Conectividad Core"}
            </h1>
          </div>

          {activeTab === "overview" && (
            <button
              onClick={handleSimulateOrder}
              className="flex items-center gap-1.5 bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-2.5 px-5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Sparkles size={12} />
              Simular Compra
            </button>
          )}

          {activeTab === "products" && (
            <button
              onClick={handleOpenAddProduct}
              className="flex items-center gap-1.5 bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-2.5 px-5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus size={12} />
              Ingreso de Producto
            </button>
          )}

          {activeTab === "categories" && (
            <button
              onClick={handleOpenAddCategory}
              className="flex items-center gap-1.5 bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-2.5 px-5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus size={12} />
              Crear Colección
            </button>
          )}

          {activeTab === "promotions" && (
            <button
              onClick={() => setIsAddCouponOpen(true)}
              className="flex items-center gap-1.5 bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-2.5 px-5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus size={12} />
              Crear Cupón
            </button>
          )}

          {activeTab === "customers" && (
            <button
              onClick={() => setIsAddCustomerOpen(true)}
              className="flex items-center gap-1.5 bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-2.5 px-5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus size={12} />
              Registrar Cliente
            </button>
          )}
        </div>

        {/* WORKSPACE CONTENT PANELS */}
        <div className="p-6 md:p-8 flex-grow">
          {/* MODULE: OVERVIEW / DASHBOARD */}
          {activeTab === "overview" && (
            <div className="flex flex-col gap-8">
              {/* Stats Tiles */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#c4c7c7] p-5 flex flex-col gap-1 rounded-xs">
                  <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-semibold">
                    Ingresos Totales
                  </span>
                  <span className="font-serif text-3xl font-medium text-charcoal">
                    {formatPrice(totalRevenue)}
                  </span>
                  <div className="flex items-center gap-1 mt-1 font-sans text-[9px] text-[#0f8a5f]">
                    <TrendingUp size={10} />
                    <span>+18.4% este mes</span>
                  </div>
                </div>

                <div className="bg-white border border-[#c4c7c7] p-5 flex flex-col gap-1 rounded-xs">
                  <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-semibold">
                    Pedidos Totales
                  </span>
                  <span className="font-serif text-3xl font-medium text-charcoal">
                    {orders.length}
                  </span>
                  <div className="mt-1 font-sans text-[9px] text-muted-gray">
                    <span>{pendingOrders} pendientes / {inTransitOrders} en tránsito</span>
                  </div>
                </div>

                <div className="bg-white border border-[#c4c7c7] p-5 flex flex-col gap-1 rounded-xs">
                  <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-semibold">
                    Coleccionistas Activos
                  </span>
                  <span className="font-serif text-3xl font-medium text-charcoal">
                    {simulatedUsers.length}
                  </span>
                  <div className="mt-1 font-sans text-[9px] text-muted-gray">
                    <span>Sincronizados en Supabase Auth</span>
                  </div>
                </div>

                <div className="bg-white border border-[#c4c7c7] p-5 flex flex-col gap-1 rounded-xs">
                  <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-semibold">
                    Ticket Promedio
                  </span>
                  <span className="font-serif text-3xl font-medium text-charcoal">
                    {formatPrice(averageOrderValue)}
                  </span>
                  <div className="mt-1 font-sans text-[9px] text-[#0f8a5f]">
                    <span>Conversión del 3.8%</span>
                  </div>
                </div>
              </div>

              {/* Two-Column split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Recent Activity Log */}
                <div className="lg:col-span-7 bg-white border border-[#c4c7c7] p-6 rounded-xs flex flex-col gap-4">
                  <div>
                    <h3 className="font-serif text-lg italic text-charcoal">Últimas Órdenes del Sistema</h3>
                    <p className="font-sans text-xs text-muted-gray mt-0.5">
                      Flujo en tiempo real del embudo de ventas y despachos sastreados.
                    </p>
                  </div>

                  <div className="space-y-4 divide-y divide-[#c4c7c7]/30">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="pt-4 first:pt-0 flex justify-between items-center text-xs">
                        <div className="flex gap-3">
                          <span className="p-2 bg-cream rounded-xs flex items-center justify-center font-bold text-[10px] text-charcoal h-9 w-9">
                            {o.id.split("-")[1]}
                          </span>
                          <div>
                            <p className="font-sans font-semibold text-charcoal">{o.customer}</p>
                            <p className="font-mono text-[9px] text-muted-gray">{o.items}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-charcoal">{formatPrice(o.total)}</p>
                          <span className={`inline-block px-1.5 py-0.5 text-[8px] font-bold uppercase rounded-xs mt-0.5 ${
                            o.status === "Entregado"
                              ? "bg-emerald-500/10 text-emerald-800"
                              : o.status === "En Camino"
                              ? "bg-blue-600/10 text-blue-800"
                              : "bg-amber-500/10 text-amber-800"
                          }`}>
                            {o.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Quick actions and promotions status */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  <div className="bg-white border border-[#c4c7c7] p-6 rounded-xs flex flex-col gap-4">
                    <div>
                      <h3 className="font-serif text-lg italic text-charcoal">Resumen de Promociones</h3>
                      <p className="font-sans text-xs text-muted-gray mt-0.5">Códigos promocionales de archivo activos.</p>
                    </div>

                    <div className="space-y-2.5">
                      {promotions.map((p) => (
                        <div key={p.code} className="flex justify-between items-center text-xs border-b border-[#c4c7c7]/20 pb-2">
                          <div>
                            <span className="font-mono font-bold text-charcoal bg-cream px-1.5 py-0.5 border border-[#c4c7c7]/30 rounded-xs">
                              {p.code}
                            </span>
                            <span className="ml-2 font-sans text-muted-gray">
                              {p.discountType === "percentage" ? `${p.discountValue}%` : formatPrice(p.discountValue)}
                            </span>
                          </div>
                          <span className={`inline-block w-2 h-2 rounded-full ${p.active ? "bg-emerald-500" : "bg-neutral-300"}`} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-charcoal text-cream p-6 rounded-xs flex flex-col gap-3">
                    <span className="font-sans text-[8px] tracking-widest text-cream/60 uppercase font-bold">Asistente Creativo</span>
                    <h4 className="font-serif text-base italic text-cream">Diseña nuevas piezas con IA</h4>
                    <p className="font-sans text-xs text-cream/70 leading-relaxed">
                      Utiliza el Laboratorio Creativo Gemini del storefront principal para crear conceptos vanguardistas. Luego podrás importarlas directamente como prendas en tu catálogo.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODULE: PRODUCTS MANAGEMENT */}
          {activeTab === "products" && (
            <div className="flex flex-col gap-6">
              
              {/* SHOPIFY-STYLE FILTER & SEARCH PANEL */}
              <div className="bg-white border border-[#c4c7c7] p-4 rounded-[12px] flex flex-col gap-4 shadow-xs">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div className="relative w-full lg:w-80 shrink-0">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-gray">
                      <Search size={14} />
                    </span>
                    <input
                      type="text"
                      placeholder="Buscar por prenda, SKU, colección..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full bg-[#fbf9f8] border border-[#c4c7c7]/80 py-2 pl-9 pr-4 font-sans text-xs focus:outline-none focus:border-brand-pink text-charcoal rounded-[8px] transition-all"
                    />
                  </div>

                  {/* Filter grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 w-full text-xs">
                    {/* Filter by Category/Collection */}
                    <div className="flex flex-col gap-1">
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-brand-pink rounded-[8px] text-charcoal font-sans cursor-pointer text-[11px]"
                      >
                        <option value="">Todas las Colecciones</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Filter by Season */}
                    <div className="flex flex-col gap-1">
                      <select
                        value={filterSeason}
                        onChange={(e) => setFilterSeason(e.target.value)}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-brand-pink rounded-[8px] text-charcoal font-sans cursor-pointer text-[11px]"
                      >
                        <option value="">Todas las Temporadas</option>
                        <option value="All Seasons">Todas</option>
                        <option value="Summer">Verano</option>
                        <option value="Autumn">Otoño</option>
                        <option value="Winter">Invierno</option>
                        <option value="Spring">Primavera</option>
                      </select>
                    </div>

                    {/* Filter by Stock Status */}
                    <div className="flex flex-col gap-1">
                      <select
                        value={filterStockStatus}
                        onChange={(e) => setFilterStockStatus(e.target.value)}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-brand-pink rounded-[8px] text-charcoal font-sans cursor-pointer text-[11px]"
                      >
                        <option value="all">Cualquier Stock</option>
                        <option value="in_stock">Con Stock (&gt;0)</option>
                        <option value="low_stock">Bajo Stock (1 a 5)</option>
                        <option value="out_of_stock">Sin Stock (0)</option>
                      </select>
                    </div>

                    {/* Filter by Featured */}
                    <div className="flex flex-col gap-1">
                      <select
                        value={filterFeatured}
                        onChange={(e) => setFilterFeatured(e.target.value)}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-brand-pink rounded-[8px] text-charcoal font-sans cursor-pointer text-[11px]"
                      >
                        <option value="all">Todos (Destacados/No)</option>
                        <option value="featured">Solo Destacados</option>
                        <option value="regular">Solo No Destacados</option>
                      </select>
                    </div>

                    {/* Filter by On Sale */}
                    <div className="flex flex-col gap-1">
                      <select
                        value={filterOnSale}
                        onChange={(e) => setFilterOnSale(e.target.value)}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-brand-pink rounded-[8px] text-charcoal font-sans cursor-pointer text-[11px]"
                      >
                        <option value="all">Cualquier Precio</option>
                        <option value="on_sale">En Oferta / Promoción</option>
                        <option value="regular">Precio Regular</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Clear filters trigger */}
                {(productSearch || filterCategory || filterSeason || filterStockStatus !== "all" || filterFeatured !== "all" || filterOnSale !== "all") && (
                  <div className="flex items-center justify-between border-t border-[#c4c7c7]/30 pt-3 text-xs">
                    <div className="text-muted-gray">
                      Filtros activos aplicados. Mostrando <span className="font-bold text-charcoal">{filteredProductsList.length}</span> prendas de {products.length}.
                    </div>
                    <button
                      onClick={() => {
                        setProductSearch("");
                        setFilterCategory("");
                        setFilterSeason("");
                        setFilterStockStatus("all");
                        setFilterFeatured("all");
                        setFilterOnSale("all");
                      }}
                      className="font-sans font-bold text-brand-pink hover:text-brand-pink/80 cursor-pointer underline underline-offset-2"
                    >
                      Limpiar todos los filtros
                    </button>
                  </div>
                )}
              </div>

              {/* BULK ACTIONS CONTEXT BANNER */}
              <div className={`p-4 rounded-[12px] flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 transition-all duration-300 shadow-xs border ${
                selectedProductIds.length > 0 
                  ? "bg-charcoal text-cream border-charcoal" 
                  : "bg-cream/10 text-muted-gray border-[#c4c7c7]/50"
              }`}>
                <div className="flex items-center gap-2">
                  {selectedProductIds.length > 0 ? (
                    <>
                      <span className="w-5 h-5 bg-brand-pink rounded-full flex items-center justify-center text-xs font-bold text-white">
                        {selectedProductIds.length}
                      </span>
                      <span className="font-serif italic text-sm text-cream">Prendas seleccionadas en lote</span>
                    </>
                  ) : (
                    <span className="font-sans text-[11px] italic text-muted-gray flex items-center gap-1.5">
                      💡 <span className="font-bold text-brand-pink">Atención sastre:</span> Para usar las opciones de lote, necesitas seleccionar al menos 1 prenda de la tabla de abajo.
                    </span>
                  )}
                </div>

                {/* Bulk Actions Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Delete bulk */}
                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkDelete();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-[#ba1a1a] hover:bg-[#ba1a1a]/90 text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60 hover:bg-neutral-200/30"
                    }`}
                    title="Eliminar de catálogo permanentemente"
                  >
                    <Trash2 size={12} /> Eliminar
                  </button>

                  {/* Change Category bulk */}
                  <select
                    value=""
                    onChange={(e) => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkChangeCategory(e.target.value);
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-sans rounded-[6px] focus:outline-none cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-white text-charcoal border-transparent" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                  >
                    <option value="">Mover a Colección...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  {/* Change Season bulk */}
                  <select
                    value=""
                    onChange={(e) => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkChangeSeason(e.target.value);
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-sans rounded-[6px] focus:outline-none cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-white text-charcoal border-transparent" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                  >
                    <option value="">Cambiar Temporada...</option>
                    <option value="All Seasons">Todas las Temporadas</option>
                    <option value="Summer">Verano</option>
                    <option value="Autumn">Otoño</option>
                    <option value="Winter">Invierno</option>
                    <option value="Spring">Primavera</option>
                  </select>

                  {/* Promotion toggle */}
                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkEnablePromotion();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-brand-pink hover:bg-brand-pink/90 text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                  >
                    <Tag size={11} /> Poner 25% Off
                  </button>

                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkDisablePromotion();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-neutral-700 hover:bg-[#525252] text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                  >
                    Quitar Ofertas
                  </button>

                  {/* Hide / Show */}
                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkHide();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-neutral-700 hover:bg-[#525252] text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                    title="Ocultar de la tienda"
                  >
                    <EyeOff size={11} /> Ocultar
                  </button>

                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkPublish();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                    title="Hacer visible en tienda"
                  >
                    <Eye size={11} /> Publicar
                  </button>

                  {/* Export selected */}
                  <button
                    onClick={() => {
                      if (selectedProductIds.length === 0) {
                        alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                        return;
                      }
                      handleBulkExport();
                    }}
                    className={`px-3 py-1.5 rounded-[6px] font-sans text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      selectedProductIds.length > 0 
                        ? "bg-blue-600 hover:bg-blue-500 text-white" 
                        : "bg-neutral-100 text-neutral-400 border border-neutral-200/50 opacity-60"
                    }`}
                    title="Exportar archivo de prendas seleccionadas"
                  >
                    <Download size={11} /> Exportar
                  </button>

                  {selectedProductIds.length > 0 && (
                    <button
                      onClick={() => setSelectedProductIds([])}
                      className="text-muted-gray hover:text-white font-sans text-[11px] ml-1.5 cursor-pointer underline"
                    >
                      Desmarcar
                    </button>
                  )}
                </div>
              </div>

              {/* TABLE LIST CARD */}
              <div className="bg-white border border-[#c4c7c7] rounded-[12px] overflow-hidden shadow-xs">
                {/* Header info */}
                <div className="p-4 border-b border-[#c4c7c7]/30 flex justify-between items-center bg-[#fbf9f8]">
                  <div className="text-xs text-muted-gray font-sans">
                    Mostrando <strong className="text-charcoal">{filteredProductsList.length}</strong> de {products.length} productos sastreros en catálogo.
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (selectedProductIds.length === 0) {
                          alert("Para usar esta opción, sí o sí necesitas seleccionar al menos 1 prenda.");
                          return;
                        }
                        handleBulkExport();
                      }}
                      className={`px-3 py-1.5 border border-[#c4c7c7] text-charcoal hover:bg-[#fbf9f8] text-[11px] font-bold uppercase tracking-wider rounded-[8px] transition-colors cursor-pointer flex items-center gap-1 ${
                        selectedProductIds.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      title="Exportar prendas seleccionadas"
                    >
                      <Download size={12} /> Exportar Selección
                    </button>
                    <button
                      onClick={() => setIsAddProductOpen(true)}
                      className="px-3 py-1.5 bg-brand-pink text-white hover:bg-brand-pink/90 text-[11px] font-bold uppercase tracking-wider rounded-[8px] transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus size={13} /> Ingreso de Producto
                    </button>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse text-left font-sans text-xs">
                    <thead>
                      <tr className="bg-[#fbf9f8] border-b border-[#c4c7c7] uppercase tracking-wider text-muted-gray text-[10px] font-bold select-none">
                        <th className="p-4 w-12 text-center">
                          <input
                            type="checkbox"
                            checked={filteredProductsList.length > 0 && selectedProductIds.length === filteredProductsList.length}
                            onChange={() => {
                              if (selectedProductIds.length === filteredProductsList.length) {
                                setSelectedProductIds([]);
                              } else {
                                setSelectedProductIds(filteredProductsList.map((p) => p.id));
                              }
                            }}
                            className="h-4 w-4 rounded-sm border-[#c4c7c7] text-brand-pink focus:ring-brand-pink cursor-pointer"
                          />
                        </th>
                        <th className="p-4 w-14">Imagen</th>
                        <th className="p-4 min-w-[200px]">Prenda &amp; SKU</th>
                        <th className="p-4">Colección / Categoría</th>
                        <th className="p-4">Precio Regular / Oferta</th>
                        <th className="p-4 w-28">Stock</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4 w-20 text-center">Destacado</th>
                        <th className="p-4 text-right min-w-[150px]">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c4c7c7]/30">
                      {filteredProductsList.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="p-10 text-center text-muted-gray italic">
                            No se encontraron prendas con los filtros aplicados. Prueba a modificar las opciones de búsqueda.
                          </td>
                        </tr>
                      ) : (
                        filteredProductsList.map((p) => {
                          const isSelected = selectedProductIds.includes(p.id);
                          const isProductFeatured = !!(p.isFeatured || p.isNew || p.homepagePosition === "Featured Products");
                          const isProductOutOfStock = (p.stock !== undefined ? p.stock : 10) <= 0;
                          const isProductHidden = p.visibleInStore === false;

                          return (
                            <tr
                              key={p.id}
                              className={`transition-all ${
                                isSelected ? "bg-brand-pink-bg/30" : "hover:bg-cream/10"
                              }`}
                            >
                              {/* Bulk selector cell */}
                              <td className="p-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectProduct(p.id)}
                                  className="h-4 w-4 rounded-sm border-[#c4c7c7] text-brand-pink focus:ring-brand-pink cursor-pointer"
                                />
                              </td>

                              {/* Image cell */}
                              <td className="p-4">
                                <div className="w-10 aspect-[3/4] bg-cream overflow-hidden border border-[#c4c7c7]/30 rounded-[6px] shadow-2xs">
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              </td>

                              {/* Name and SKU */}
                              <td className="p-4">
                                <div>
                                  <span
                                    onClick={() => handleOpenEditProduct(p)}
                                    className="font-serif italic text-[13px] text-charcoal font-bold hover:text-brand-pink cursor-pointer transition-colors block"
                                  >
                                    {p.name}
                                  </span>
                                  <span className="font-mono text-[9px] text-muted-gray block tracking-wider mt-0.5 uppercase">
                                    SKU: {p.sku || `KEV-${p.id}`}
                                  </span>
                                </div>
                              </td>

                              {/* Category */}
                              <td className="p-4">
                                <span className="font-mono text-[10px] text-muted-gray uppercase tracking-wider font-semibold bg-[#fbf9f8] px-2 py-0.5 rounded-[4px] border border-[#c4c7c7]/40">
                                  {p.category}
                                </span>
                              </td>

                              {/* Price */}
                              <td className="p-4">
                                {p.isSale ? (
                                  <div className="flex flex-col">
                                    <span className="text-[#ba1a1a] font-bold text-xs">
                                      {p.discountPrice ? `${p.discountPrice} ${storeSettings.currency}` : "Oferta"}
                                    </span>
                                    <span className="text-[10px] text-muted-gray line-through">
                                      {p.price.toFixed(2)} {storeSettings.currency}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="font-bold text-charcoal text-xs">
                                    {p.price.toFixed(2)} {storeSettings.currency}
                                  </span>
                                )}
                              </td>

                              {/* Editable Stock */}
                              <td className="p-4">
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={p.stock !== undefined ? p.stock : 10}
                                    onChange={(e) => handleUpdateStock(p.id, parseInt(e.target.value) || 0)}
                                    className={`w-16 bg-[#fbf9f8] border p-1 text-center font-mono text-xs focus:outline-none focus:border-brand-pink rounded-[6px] ${
                                      isProductOutOfStock ? "border-[#ba1a1a]/40 text-[#ba1a1a] font-bold" : "border-[#c4c7c7]/80 text-charcoal"
                                    }`}
                                    title="Modificar stock directamente"
                                  />
                                </div>
                              </td>

                              {/* Status Badge */}
                              <td className="p-4 select-none">
                                {isProductHidden ? (
                                  <span className="inline-flex items-center gap-1 text-muted-gray font-bold uppercase text-[9px] tracking-wider bg-neutral-100 px-2 py-0.5 rounded-[4px]">
                                    ✖ Oculto
                                  </span>
                                ) : isProductOutOfStock ? (
                                  <span className="inline-flex items-center gap-1 text-[#ba1a1a] font-bold uppercase text-[9px] tracking-wider bg-[#ba1a1a]/10 px-2 py-0.5 rounded-[4px]">
                                    ✖ Agotado
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold uppercase text-[9px] tracking-wider bg-emerald-50 px-2 py-0.5 rounded-[4px]">
                                    ✔ Activo
                                  </span>
                                )}
                              </td>

                              {/* Featured status check */}
                              <td className="p-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFeatured(p.id)}
                                  className={`p-1.5 rounded-full hover:bg-cream/30 transition-all cursor-pointer`}
                                  title={isProductFeatured ? "Quitar de destacados" : "Marcar como destacado"}
                                >
                                  <Star
                                    size={14}
                                    className={
                                      isProductFeatured
                                        ? "fill-amber-400 text-amber-400 drop-shadow-sm scale-110"
                                        : "text-muted-gray hover:text-amber-400"
                                    }
                                  />
                                </button>
                              </td>

                              {/* Action Buttons */}
                              <td className="p-4 text-right">
                                <div className="flex justify-end gap-1">
                                  {/* Edit full */}
                                  <button
                                    onClick={() => handleOpenEditProduct(p)}
                                    className="p-1.5 border border-[#c4c7c7] bg-white text-muted-gray hover:text-charcoal hover:border-charcoal rounded-[8px] transition-colors cursor-pointer"
                                    title="Editar ficha completa"
                                  >
                                    <Edit2 size={11} />
                                  </button>

                                  {/* Duplicate */}
                                  <button
                                    onClick={() => handleDuplicateProduct(p)}
                                    className="p-1.5 border border-[#c4c7c7] bg-white text-muted-gray hover:text-charcoal hover:border-charcoal rounded-[8px] transition-colors cursor-pointer"
                                    title="Duplicar producto"
                                  >
                                    <Copy size={11} />
                                  </button>

                                  {/* Hide/Show */}
                                  <button
                                    onClick={() => handleToggleVisibility(p.id)}
                                    className="p-1.5 border border-[#c4c7c7] bg-white text-muted-gray hover:text-charcoal hover:border-charcoal rounded-[8px] transition-colors cursor-pointer"
                                    title={p.visibleInStore === false ? "Mostrar en catálogo" : "Ocultar de catálogo"}
                                  >
                                    {p.visibleInStore === false ? <EyeOff size={11} /> : <Eye size={11} />}
                                  </button>

                                  {/* Toggle Sale / Promotion */}
                                  <button
                                    onClick={() => handleToggleSale(p.id)}
                                    className={`p-1.5 border rounded-[8px] transition-colors cursor-pointer ${
                                      p.isSale
                                        ? "bg-[#ba1a1a]/10 border-[#ba1a1a]/30 text-[#ba1a1a]"
                                        : "bg-white border-[#c4c7c7] text-muted-gray hover:text-charcoal hover:border-charcoal"
                                    }`}
                                    title={p.isSale ? "Quitar descuento de promoción" : "Poner en promoción"}
                                  >
                                    <Tag size={11} />
                                  </button>

                                  {/* Delete */}
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="p-1.5 border border-[#c4c7c7] bg-white text-muted-gray hover:text-[#ba1a1a] hover:border-[#ba1a1a] rounded-[8px] transition-colors cursor-pointer"
                                    title="Eliminar permanentemente de catálogo"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MODULE: CATEGORIES MANAGEMENT */}
          {activeTab === "categories" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-white border border-[#c4c7c7] overflow-hidden rounded-xs flex flex-col justify-between group">
                    <div>
                      <div className="aspect-[16/9] bg-cream overflow-hidden border-b border-[#c4c7c7]/40 relative">
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103" />
                        <span className="absolute bottom-2 left-2 bg-charcoal text-cream font-mono text-[9px] font-bold tracking-widest uppercase px-2 py-0.5">
                          {cat.id}
                        </span>
                      </div>
                      <div className="p-5">
                        <h4 className="font-serif italic text-lg text-charcoal font-medium">{cat.name}</h4>
                        <p className="font-sans text-xs text-muted-gray mt-1 leading-normal">{cat.description || "Sin descripción proporcionada."}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-[#fbf9f8] border-t border-[#c4c7c7]/30 flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditCategory(cat)}
                        className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider border border-[#c4c7c7] bg-white text-muted-gray hover:border-charcoal hover:text-charcoal transition-colors cursor-pointer rounded-xs"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider border border-[#c4c7c7] bg-white text-muted-gray hover:border-red-500 hover:text-red-500 transition-colors cursor-pointer rounded-xs"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE: ORDERS LOGISTICS */}
          {activeTab === "orders" && (
            <div className="flex flex-col gap-6">
              {/* Order Tabs */}
              <div className="flex border border-[#c4c7c7] overflow-hidden bg-white p-1 rounded-xs w-max gap-1">
                {(["All", "Pendiente", "En Camino", "Entregado"] as const).map((filterOpt) => (
                  <button
                    key={filterOpt}
                    onClick={() => setOrderFilter(filterOpt)}
                    className={`px-4 py-1.5 text-[10px] font-bold tracking-wider uppercase transition-colors cursor-pointer rounded-xs ${
                      orderFilter === filterOpt
                        ? "bg-charcoal text-cream font-bold"
                        : "text-muted-gray hover:text-charcoal"
                    }`}
                  >
                    {filterOpt === "All" ? "Todos" : filterOpt}
                  </button>
                ))}
              </div>

              {/* Table List */}
              <div className="w-full overflow-x-auto border border-[#c4c7c7] bg-white rounded-xs">
                <table className="w-full border-collapse text-left font-sans text-xs">
                  <thead>
                    <tr className="bg-[#fbf9f8] border-b border-[#c4c7c7] uppercase tracking-wider text-muted-gray text-[10px] font-bold">
                      <th className="p-4">Pedido ID</th>
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Prendas de Archivo</th>
                      <th className="p-4">Monto Neto</th>
                      <th className="p-4">Estado Envío</th>
                      <th className="p-4 text-right">Detalles / Procesar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c4c7c7]/30">
                    {filteredOrdersList.map((o) => (
                      <tr key={o.id} className="hover:bg-cream/20 transition-colors">
                        <td className="p-4 font-mono font-bold text-charcoal">{o.id}</td>
                        <td className="p-4">
                          <div>
                            <p className="font-semibold text-charcoal">{o.customer}</p>
                            <p className="text-[10px] text-muted-gray">{o.email}</p>
                          </div>
                        </td>
                        <td className="p-4 text-muted-gray max-w-xs truncate">{o.items}</td>
                        <td className="p-4 font-semibold text-charcoal">{o.total.toFixed(2)} {storeSettings.currency}</td>
                        <td className="p-4">
                          <span className={`inline-block px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-xs ${
                            o.status === "Entregado"
                              ? "bg-emerald-500/10 text-emerald-800"
                              : o.status === "En Camino"
                              ? "bg-blue-600/10 text-blue-800"
                              : "bg-amber-500/10 text-amber-800"
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setSelectedOrderDetails(o)}
                              className="px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider border border-[#c4c7c7] bg-white text-muted-gray hover:text-charcoal hover:border-charcoal transition-colors cursor-pointer rounded-xs"
                            >
                              Ver Detalle
                            </button>
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                              className="px-2 py-1.5 text-[9px] font-bold uppercase tracking-wider border border-charcoal bg-white text-charcoal focus:outline-none rounded-xs cursor-pointer"
                            >
                              <option value="Pendiente">Pendiente</option>
                              <option value="En Camino">En Camino</option>
                              <option value="Entregado">Entregado</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODULE: CUSTOMERS / CRM */}
          {activeTab === "customers" && (
            <div className="flex flex-col gap-6">
              {/* Warning or description */}
              <div className="flex justify-between items-center bg-white p-4 border border-[#c4c7c7] rounded-xs">
                <p className="font-sans text-xs text-muted-gray">
                  Este es el registro oficial de cuentas de clientes sincronizado con Supabase. Puedes cambiar sus roles jerárquicos o ver sus métricas de compra acumuladas.
                </p>
                <div className="relative w-64">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-gray">
                    <Search size={14} />
                  </span>
                  <input
                    type="text"
                    placeholder="Filtrar por nombre, email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full bg-cream/30 border border-[#c4c7c7] py-2 pl-9 pr-4 font-sans text-xs focus:outline-none focus:border-charcoal text-charcoal rounded-xs"
                  />
                </div>
              </div>

              {/* CRM Table */}
              <div className="w-full overflow-x-auto border border-[#c4c7c7] bg-white rounded-xs shadow-xs">
                <table className="w-full border-collapse text-left font-sans text-xs">
                  <thead>
                    <tr className="bg-[#fbf9f8] border-b border-[#c4c7c7] uppercase tracking-wider text-muted-gray text-[10px] font-bold">
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Rol en la Tienda</th>
                      <th className="p-4">Compras Totales</th>
                      <th className="p-4">Fecha Registro</th>
                      <th className="p-4 text-right">Acción de Rango</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c4c7c7]/30">
                    {filteredUsers.map((userItem) => {
                      const totalSpent = computeUserSpent(userItem.email);
                      return (
                        <tr key={userItem.id} className="hover:bg-cream/20 transition-colors">
                          <td className="p-4 font-medium text-charcoal">{userItem.name}</td>
                          <td className="p-4 text-muted-gray font-mono">{userItem.email}</td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-xs ${
                              userItem.role === "Administrador"
                                ? "bg-[#ba1a1a]/10 text-[#ba1a1a]"
                                : userItem.role === "Empleado"
                                ? "bg-blue-600/10 text-blue-800"
                                : "bg-emerald-600/10 text-emerald-800"
                            }`}>
                              {userItem.role}
                            </span>
                          </td>
                          <td className="p-4 font-semibold text-charcoal">
                            {totalSpent.toFixed(2)} {storeSettings.currency}
                          </td>
                          <td className="p-4 text-muted-gray">
                            {new Date(userItem.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 text-right">
                            {profile?.role === "Administrador" ? (
                              <div className="flex justify-end gap-1.5">
                                {(["Cliente", "Empleado", "Administrador"] as UserRole[]).map((roleOption) => (
                                  <button
                                    key={roleOption}
                                    disabled={userItem.role === roleOption}
                                    onClick={async () => {
                                      await updateUserRole(userItem.id, roleOption);
                                    }}
                                    className={`px-2 py-0.5 text-[8px] font-bold tracking-wider uppercase border transition-all cursor-pointer rounded-xs ${
                                      userItem.role === roleOption
                                        ? "bg-charcoal text-cream border-charcoal opacity-40 cursor-not-allowed"
                                        : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal hover:text-charcoal"
                                    }`}
                                  >
                                    {roleOption === "Administrador" ? "Admin" : roleOption === "Empleado" ? "Staff" : "Clie"}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-muted-gray/50 italic font-medium">Bloqueado</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODULE: PROMOTIONS */}
          {activeTab === "promotions" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Promo stats card */}
                <div className="md:col-span-4 bg-white border border-[#c4c7c7] p-5 rounded-xs flex flex-col justify-between">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold flex items-center gap-1">
                      <Percent size={11} /> Impacto de Cupones
                    </span>
                    <h3 className="font-serif text-xl italic text-charcoal font-medium mt-1">Desempeño de Campañas</h3>
                    <p className="font-sans text-xs text-muted-gray leading-normal">
                      Mide el total de usos e ingresos de cupones de descuento vigentes de KeVICIO.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#c4c7c7]/30 text-xs flex justify-between">
                    <span className="text-muted-gray">Total Cupones Usados:</span>
                    <strong className="font-semibold text-charcoal">
                      {promotions.reduce((sum, p) => sum + p.usageCount, 0)} usos
                    </strong>
                  </div>
                </div>

                {/* Coupons list table */}
                <div className="md:col-span-8 bg-white border border-[#c4c7c7] rounded-xs overflow-hidden">
                  <table className="w-full border-collapse text-left font-sans text-xs">
                    <thead>
                      <tr className="bg-[#fbf9f8] border-b border-[#c4c7c7] uppercase tracking-wider text-muted-gray text-[10px] font-bold">
                        <th className="p-4">Código</th>
                        <th className="p-4">Tipo / Valor</th>
                        <th className="p-4">Compra Mínima</th>
                        <th className="p-4">Usos</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c4c7c7]/30">
                      {promotions.map((p) => (
                        <tr key={p.code} className="hover:bg-cream/20 transition-colors">
                          <td className="p-4">
                            <span className="font-mono font-bold text-charcoal bg-cream border border-[#c4c7c7]/40 px-2 py-0.5 rounded-xs">
                              {p.code}
                            </span>
                          </td>
                          <td className="p-4">
                            {p.discountType === "percentage" ? `${p.discountValue}%` : `${p.discountValue} ${storeSettings.currency}`}
                          </td>
                          <td className="p-4 text-muted-gray">
                            {p.minSpend ? `${p.minSpend} ${storeSettings.currency}` : "Ninguno"}
                          </td>
                          <td className="p-4 font-mono text-muted-gray">{p.usageCount}</td>
                          <td className="p-4">
                            <button
                              onClick={() => handleTogglePromo(p.code)}
                              className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-xs transition-colors cursor-pointer ${
                                p.active
                                  ? "bg-emerald-500/10 text-emerald-800"
                                  : "bg-neutral-200 text-neutral-600"
                              }`}
                            >
                              {p.active ? "Activo" : "Inactivo"}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeletePromo(p.code)}
                              className="p-1.5 border border-[#c4c7c7] bg-white text-muted-gray hover:text-red-500 hover:border-red-500 rounded-xs transition-colors cursor-pointer"
                              title="Eliminar cupón"
                            >
                              <Trash2 size={11} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MODULE: GENERAL STORE SETTINGS */}
          {activeTab === "settings" && (
            <div className="bg-white border border-[#c4c7c7] p-6 md:p-8 rounded-xs">
              <form onSubmit={handleSaveSettingsSubmit} className="flex flex-col gap-6">
                <div className="border-b border-[#c4c7c7]/40 pb-4">
                  <h3 className="font-serif text-lg italic text-charcoal">Configuración de Marca</h3>
                  <p className="font-sans text-xs text-muted-gray">Personaliza los parámetros globales de visualización de la tienda.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-wider text-charcoal">
                      Nombre de la Tienda
                    </label>
                    <input
                      type="text"
                      value={storeSettings.storeName}
                      onChange={(e) => handleUpdateSetting("storeName", e.target.value)}
                      className="bg-cream/40 border border-[#c4c7c7] p-2.5 font-sans text-xs text-charcoal focus:outline-none focus:border-charcoal rounded-xs"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-wider text-charcoal">
                      Límite de Envío Gratis
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={storeSettings.freeShippingLimit}
                        onChange={(e) => handleUpdateSetting("freeShippingLimit", parseFloat(e.target.value))}
                        className="w-full bg-cream/40 border border-[#c4c7c7] p-2.5 font-sans text-xs text-charcoal focus:outline-none focus:border-charcoal rounded-xs"
                        required
                      />
                      <span className="absolute right-3 top-2.5 font-sans text-xs text-muted-gray font-bold">
                        {storeSettings.currency}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-wider text-charcoal">
                      Mensaje de Barra de Anuncio
                    </label>
                    <input
                      type="text"
                      value={storeSettings.announcement}
                      onChange={(e) => handleUpdateSetting("announcement", e.target.value)}
                      className="bg-cream/40 border border-[#c4c7c7] p-2.5 font-sans text-xs text-charcoal focus:outline-none focus:border-charcoal rounded-xs"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-sans text-[11px] font-semibold uppercase tracking-wider text-charcoal">
                      Moneda Predeterminada
                    </label>
                    <select
                      value={storeSettings.currency}
                      onChange={(e) => {
                        handleUpdateSetting("currency", e.target.value);
                        setActiveCurrency(e.target.value as CurrencyCode);
                      }}
                      className="bg-cream/40 border border-[#c4c7c7] p-2.5 font-sans text-xs text-charcoal focus:outline-none focus:border-charcoal rounded-xs cursor-pointer"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} ({c.symbol})
                        </option>
                      ))}
                    </select>
                    
                    <div className="mt-4 p-4 border border-[#c4c7c7]/50 bg-cream/40 rounded-xs">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-charcoal mb-2">
                        Vista Previa de Formato
                      </p>
                      <div className="flex gap-4">
                        <span className="font-mono text-muted-gray">1.000,00 EUR =</span>
                        <span className="font-serif italic font-bold text-charcoal">
                          {formatPrice(1000)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Switch row */}
                  <div className="flex items-center gap-6 md:col-span-2 py-4 border-y border-[#c4c7c7]/30">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="showAnnounce"
                        checked={storeSettings.showAnnouncement}
                        onChange={(e) => handleUpdateSetting("showAnnouncement", e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-charcoal focus:ring-charcoal"
                      />
                      <label htmlFor="showAnnounce" className="font-sans text-xs font-semibold text-charcoal uppercase tracking-wider select-none cursor-pointer">
                        Mostrar Barra de Anuncio
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="maintenance"
                        checked={storeSettings.maintenanceMode}
                        onChange={(e) => handleUpdateSetting("maintenanceMode", e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-charcoal focus:ring-charcoal"
                      />
                      <label htmlFor="maintenance" className="font-sans text-xs font-semibold text-charcoal uppercase tracking-wider select-none cursor-pointer">
                        Modo Mantenimiento
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <button
                    type="button"
                    onClick={handleRestoreDefaultSettings}
                    className="font-sans text-[10px] font-bold tracking-widest text-muted-gray hover:text-charcoal uppercase underline cursor-pointer"
                  >
                    Restablecer Valores de Fábrica
                  </button>
                  <button
                    type="submit"
                    className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 px-8 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    Guardar Configuración
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* MODULE: HOMEPAGE DESIGN CUSTOMIZATION */}
          {activeTab === "homepage" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-fade-in">
              {/* Left Side: Customizer Controls */}
              <div className="xl:col-span-7 flex flex-col gap-6">
                
                {/* Section 1: Héroe de Portada (Banner) */}
                <div className="bg-white border border-[#c4c7c7] p-6 rounded-[18px]">
                  <div className="border-b border-brand-pink-light/30 pb-3 mb-5 flex items-center gap-2">
                    <span className="p-1.5 bg-brand-pink-light rounded-full text-brand-pink">
                      <Image size={14} />
                    </span>
                    <div>
                      <h3 className="font-serif text-lg italic text-charcoal">Héroe de Portada (Banner Principal)</h3>
                      <p className="font-sans text-[11px] text-muted-gray">Configura los textos y la imagen del gran banner superior.</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {/* Subtitle / Vol. */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal flex justify-between">
                        <span>Subtítulo de Portada</span>
                        <span className="text-muted-gray text-[9px] lowercase font-normal">(p. ej. volúmenes o colecciones)</span>
                      </label>
                      <input
                        type="text"
                        value={storeSettings.heroSubtitle || ""}
                        onChange={(e) => {
                          handleUpdateSetting("heroSubtitle", e.target.value);
                          localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                            ...storeSettings,
                            heroSubtitle: e.target.value
                          }));
                        }}
                        placeholder="EL ESTUDIO DE ARCHIVO / VOL. III"
                        className="bg-brand-pink-bg/40 border border-brand-pink-light/60 focus:border-brand-pink p-2.5 font-sans text-xs text-charcoal focus:outline-none rounded-[12px] transition-all"
                      />
                    </div>

                    {/* Title */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">
                        Título Principal
                      </label>
                      <input
                        type="text"
                        value={storeSettings.heroTitle || ""}
                        onChange={(e) => {
                          handleUpdateSetting("heroTitle", e.target.value);
                          localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                            ...storeSettings,
                            heroTitle: e.target.value
                          }));
                        }}
                        placeholder="Una exploración de la permanencia."
                        className="bg-brand-pink-bg/40 border border-brand-pink-light/60 focus:border-brand-pink p-2.5 font-sans text-xs text-charcoal focus:outline-none rounded-[12px] transition-all"
                      />
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">
                        Descripción de Portada
                      </label>
                      <textarea
                        rows={3}
                        value={storeSettings.heroDescription || ""}
                        onChange={(e) => {
                          handleUpdateSetting("heroDescription", e.target.value);
                          localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                            ...storeSettings,
                            heroDescription: e.target.value
                          }));
                        }}
                        placeholder="Siluetas refinadas y textiles de herencia..."
                        className="bg-brand-pink-bg/40 border border-brand-pink-light/60 focus:border-brand-pink p-2.5 font-sans text-xs text-charcoal focus:outline-none rounded-[12px] transition-all resize-none"
                      />
                    </div>

                    {/* Image Upload for Hero Banner */}
                    <div className="flex flex-col gap-1.5">
                      <ImageUploader
                        id="hero-banner-uploader"
                        images={storeSettings.heroImage ? [storeSettings.heroImage] : []}
                        onChange={(imgs) => {
                          const newUrl = imgs[0] || "";
                          handleUpdateSetting("heroImage", newUrl);
                          localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                            ...storeSettings,
                            heroImage: newUrl
                          }));
                        }}
                        maxImages={1}
                        label="Imagen de Fondo del Banner Principal"
                      />
                    </div>

                    {/* Manual URL Optional Input */}
                    <details className="cursor-pointer">
                      <summary className="font-sans text-[9px] uppercase tracking-wider text-muted-gray hover:text-brand-pink transition-colors">
                        Ver / Editar URL de imagen directamente
                      </summary>
                      <div className="flex flex-col gap-1.5 mt-2">
                        <input
                          type="text"
                          value={storeSettings.heroImage || ""}
                          onChange={(e) => {
                            handleUpdateSetting("heroImage", e.target.value);
                            localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                              ...storeSettings,
                              heroImage: e.target.value
                            }));
                          }}
                          placeholder="https://... o datos base64"
                          className="bg-brand-pink-bg/40 border border-brand-pink-light/60 focus:border-brand-pink p-2 font-sans text-[11px] text-charcoal focus:outline-none rounded-[10px] transition-all"
                        />
                      </div>
                    </details>

                    {/* Quick Vintage Presets */}
                    <div className="flex flex-col gap-2 mt-1">
                      <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-muted-gray">Filtros de Estilo Rápidos (Imágenes de Archivo):</span>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          {
                            label: "Estudio Sastre Clásico",
                            url: "https://lh3.googleusercontent.com/aida-public/AB6AXuA53cKPA-g7JQC0sY5dDmF9w2TmUFFYaVUnXFOuFZvUdR_4zK2bKopmnxmx2mzKONBBFmag4E_8n5AiMgfh7i04icEupic7YXUw3WI_vpgFcj3wPFlS1unCJNhUCgexblipCYj0sSyqiNfOxJY6UoGA9yHx7gOXgak5Os4L8IjrJovKD42CgnQ7f1bZTjk0-qWo3Et6_MYUdG-JIByMyE_YzzSKVng59Fy1RTGsjt9RxSgzI4D-FXYe87NumHRszUh1DZYavtK27VTD"
                          },
                          {
                            label: "Colección Denim Circular",
                            url: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH"
                          },
                          {
                            label: "Atelier Vintage",
                            url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAW1ar8ehVWxwkxARsxJ6RCaF9a2qLH74IFVZLeft7jB_RzlXNGHhUz5LNmIvawVcT8GRjwZ0BBHxjbiVkX_phM1uwpYzizcwphCnTWiTfUYGfw8RF9W9XBT98o6rH7q6qJa5w7VS2Gg5buW_jilvW15lS1Z2JmObu0OI-viVKRORtZZisVbwGFs3PBcVx6Trdl9Ke3AcOBJxe2q2Kq__qMIk1xCNO_bzwOKeZsYmplytwiY1mj7IfVbV8uPcuV6ILoXxpmf_BwFtYO"
                          },
                          {
                            label: "Ediciones Limitadas",
                            url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAnBvD9pUoT942YnAtvV05D6n_2qE3IqB9DInbS-pGzB5-707S-fQe1n_Lms0L-g9-q5jL7H2Zk"
                          }
                        ].map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              handleUpdateSetting("heroImage", preset.url);
                              localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                                ...storeSettings,
                                heroImage: preset.url
                              }));
                            }}
                            className={`px-3 py-2 text-[10px] text-left rounded-[10px] border transition-all cursor-pointer truncate ${
                              storeSettings.heroImage === preset.url
                                ? "bg-brand-pink text-white border-brand-pink font-semibold shadow-sm"
                                : "bg-[#fbf9f8] text-muted-gray border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Section 2: Reordenar y Seleccionar Prendas Destacadas */}
                <div className="bg-white border border-[#c4c7c7] p-6 rounded-[18px] flex flex-col gap-6">
                  
                  {/* Title & info */}
                  <div className="border-b border-brand-pink-light/30 pb-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-brand-pink-light rounded-full text-brand-pink">
                        <Sliders size={14} />
                      </span>
                      <div>
                        <h3 className="font-serif text-lg italic text-charcoal">Prendas Destacadas en Portada</h3>
                        <p className="font-sans text-[11px] text-muted-gray">Selecciona, reordena y configura tus mejores prendas de portada.</p>
                      </div>
                    </div>
                    <span className="font-sans text-[10px] bg-brand-pink-light/50 text-brand-pink px-2.5 py-1 rounded-full font-bold">
                      {(storeSettings.featuredProductIds || []).length} Destacados
                    </span>
                  </div>

                  {/* SUB-SECTION A: Ordering list with Move Up / Move Down */}
                  <div>
                    <h4 className="font-sans text-[11px] font-bold uppercase tracking-wider text-charcoal mb-2.5">
                      1. Orden de Visualización de Portada (Sastreo Interactivo)
                    </h4>
                    
                    {(storeSettings.featuredProductIds || []).length === 0 ? (
                      <div className="p-5 border border-dashed border-brand-pink-light rounded-[16px] text-center bg-brand-pink-bg/20">
                        <p className="font-sans text-xs text-muted-gray italic">No hay productos destacados. Selecciona prendas abajo para destacarlas.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 bg-[#fbf9f8] border border-[#c4c7c7] p-3 rounded-[16px]">
                        {(storeSettings.featuredProductIds || []).map((id: string, index: number) => {
                          const prod = products.find(p => p.id === id);
                          if (!prod) return null;
                          return (
                            <div 
                              key={`ord-${prod.id}`}
                              className="flex items-center justify-between p-2.5 bg-white border border-brand-pink-light/40 hover:border-brand-pink rounded-[12px] transition-all group shadow-sm"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-12 rounded-[6px] overflow-hidden bg-brand-pink-bg border border-brand-pink-light/20 shrink-0">
                                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                  <span className="font-serif italic text-xs font-semibold text-charcoal leading-tight block">{prod.name}</span>
                                  <span className="font-mono text-[9px] text-muted-gray">{prod.category} • {prod.price} {storeSettings.currency}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={() => {
                                    const featuredIds = [...(storeSettings.featuredProductIds || [])];
                                    if (index > 0) {
                                      const temp = featuredIds[index];
                                      featuredIds[index] = featuredIds[index - 1];
                                      featuredIds[index - 1] = temp;
                                      handleUpdateSetting("featuredProductIds", featuredIds);
                                      localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                                        ...storeSettings,
                                        featuredProductIds: featuredIds
                                      }));
                                    }
                                  }}
                                  className={`p-1 border border-brand-pink-light/40 rounded-[6px] bg-white transition-all ${
                                    index === 0 
                                      ? "text-muted-gray/30 bg-gray-50 border-gray-100 cursor-not-allowed" 
                                      : "text-brand-pink hover:bg-brand-pink hover:text-white hover:border-brand-pink cursor-pointer"
                                  }`}
                                  title="Subir posición"
                                >
                                  <ArrowUp size={12} />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === (storeSettings.featuredProductIds || []).length - 1}
                                  onClick={() => {
                                    const featuredIds = [...(storeSettings.featuredProductIds || [])];
                                    if (index < featuredIds.length - 1) {
                                      const temp = featuredIds[index];
                                      featuredIds[index] = featuredIds[index + 1];
                                      featuredIds[index + 1] = temp;
                                      handleUpdateSetting("featuredProductIds", featuredIds);
                                      localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                                        ...storeSettings,
                                        featuredProductIds: featuredIds
                                      }));
                                    }
                                  }}
                                  className={`p-1 border border-brand-pink-light/40 rounded-[6px] bg-white transition-all ${
                                    index === (storeSettings.featuredProductIds || []).length - 1 
                                      ? "text-muted-gray/30 bg-gray-50 border-gray-100 cursor-not-allowed" 
                                      : "text-brand-pink hover:bg-brand-pink hover:text-white hover:border-brand-pink cursor-pointer"
                                  }`}
                                  title="Bajar posición"
                                >
                                  <ArrowDown size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const featuredIds = (storeSettings.featuredProductIds || []).filter((fid: string) => fid !== prod.id);
                                    handleUpdateSetting("featuredProductIds", featuredIds);
                                    localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                                      ...storeSettings,
                                      featuredProductIds: featuredIds
                                    }));
                                  }}
                                  className="p-1 border border-brand-pink-light/40 rounded-[6px] bg-white text-muted-gray hover:text-red-500 hover:border-red-300 hover:bg-red-50 cursor-pointer transition-all"
                                  title="Quitar de portada"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* SUB-SECTION B: Full product checklist with quick tag toggles (Featured, New, Sale) */}
                  <div>
                    <h4 className="font-sans text-[11px] font-bold uppercase tracking-wider text-charcoal mb-2.5">
                      2. Catálogo de Prendas y Toggles de Visualización
                    </h4>
                    
                    <div className="max-h-[350px] overflow-y-auto border border-[#c4c7c7] rounded-[16px] divide-y divide-[#c4c7c7]/20 bg-white">
                      {products.map((p) => {
                        const isCurrentlyFeatured = (storeSettings.featuredProductIds || []).includes(p.id);
                        return (
                          <div key={`cust-item-${p.id}`} className="p-3 hover:bg-brand-pink-bg/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors">
                            <div className="flex items-center gap-3">
                              {/* Thumbnail */}
                              <div className="w-8 h-10 rounded-[6px] overflow-hidden bg-brand-pink-bg border border-brand-pink-light/20 shrink-0">
                                <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <span className="font-serif italic text-xs font-semibold text-charcoal block">{p.name}</span>
                                <span className="font-sans text-[10px] text-muted-gray uppercase tracking-wide">{p.category} • {p.price} {storeSettings.currency}</span>
                              </div>
                            </div>

                            {/* Triple badge customization controls! (Featured, New, On Sale) */}
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Toggle Featured */}
                              <button
                                type="button"
                                onClick={() => {
                                  const featuredIds = [...(storeSettings.featuredProductIds || [])];
                                  const exists = featuredIds.includes(p.id);
                                  let updatedIds;
                                  if (exists) {
                                    updatedIds = featuredIds.filter(id => id !== p.id);
                                  } else {
                                    updatedIds = [...featuredIds, p.id];
                                  }
                                  handleUpdateSetting("featuredProductIds", updatedIds);
                                  localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                                    ...storeSettings,
                                    featuredProductIds: updatedIds
                                  }));
                                }}
                                className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer ${
                                  isCurrentlyFeatured
                                    ? "bg-brand-pink text-white border-brand-pink"
                                    : "bg-white text-muted-gray border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                                }`}
                              >
                                {isCurrentlyFeatured ? "★ En Portada" : "☆ Destacar"}
                              </button>

                              {/* Toggle New */}
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = products.map(item => item.id === p.id ? { ...item, isNew: !item.isNew } : item);
                                  setProducts(updated);
                                  localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
                                }}
                                className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer ${
                                  p.isNew
                                    ? "bg-charcoal text-white border-charcoal"
                                    : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal hover:text-charcoal"
                                }`}
                              >
                                {p.isNew ? "● Nuevo" : "○ Nuevo"}
                              </button>

                              {/* Toggle Sale */}
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = products.map(item => {
                                    if (item.id === p.id) {
                                      const isCurrentlySale = !item.isSale;
                                      return {
                                        ...item,
                                        isSale: isCurrentlySale,
                                        discountPrice: isCurrentlySale ? Math.round(item.price * 0.7) : undefined
                                      };
                                    }
                                    return item;
                                  });
                                  setProducts(updated);
                                  localStorage.setItem("keVICIO_admin_products", JSON.stringify(updated));
                                }}
                                className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer ${
                                  p.isSale
                                    ? "bg-brand-pink-light text-brand-pink border-brand-pink"
                                    : "bg-white text-muted-gray border-[#c4c7c7] hover:border-brand-pink hover:text-brand-pink"
                                }`}
                              >
                                {p.isSale ? "🏷️ Oferta" : "○ Oferta"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Section 3: Gestor y Reordenador de Secciones (Homepage Manager) */}
                <div className="bg-white border border-[#c4c7c7] p-6 rounded-[18px] flex flex-col gap-6">
                  <div className="border-b border-brand-pink-light/30 pb-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-brand-pink-light rounded-full text-brand-pink">
                        <Layers size={14} />
                      </span>
                      <div>
                        <h3 className="font-serif text-lg italic text-charcoal">Gestor y Orden de Secciones de Portada</h3>
                        <p className="font-sans text-[11px] text-muted-gray">Configura la visibilidad, los títulos y el orden de todas las secciones.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {(() => {
                      const sectionsList = [
                        { id: "hero", defaultName: "Héroe de Portada", desc: "Gran banner principal de entrada con imagen de archivo" },
                        { id: "featured", defaultName: "Prendas Destacadas", desc: "Carrusel/grilla de prendas seleccionadas manualmente por el sastre" },
                        { id: "categories", defaultName: "Nuestras Colecciones", desc: "Mosaico dinámico de categorías de ropa de archivo" },
                        { id: "bento_editorial", defaultName: "Bento Editorial / Sostenible", desc: "Módulo bento destacado con mensaje ecológico e imágenes vintage" },
                        { id: "new_arrivals", defaultName: "Novedades de la Semana", desc: "Prendas con el toggle 'Nuevo' activado" },
                        { id: "seasonal", defaultName: "Selección de Temporada", desc: "Prendas que coinciden con la temporada configurada" },
                        { id: "best_sellers", defaultName: "Más Vendidos de Archivo", desc: "Prendas en posición 'Best Sellers'" },
                        { id: "promotions", defaultName: "Ofertas y Liquidación", desc: "Prendas con descuento o toggle 'On Sale' habilitado" },
                        { id: "recommended", defaultName: "Recomendados para Ti", desc: "Prendas recomendadas según prioridad de visualización" },
                        { id: "clearance", defaultName: "Liquidación Final", desc: "Últimas oportunidades de archivo con bajos precios" }
                      ];

                      const currentOrder = storeSettings.homepageSectionOrder || [
                        "hero",
                        "featured",
                        "categories",
                        "bento_editorial",
                        "new_arrivals",
                        "seasonal",
                        "best_sellers",
                        "promotions",
                        "recommended",
                        "clearance"
                      ];

                      const currentSectionsConfig = storeSettings.homepageSections || {};

                      const handleMoveSection = (index: number, direction: "up" | "down") => {
                        const newOrder = [...currentOrder];
                        const targetIndex = direction === "up" ? index - 1 : index + 1;
                        if (targetIndex < 0 || targetIndex >= newOrder.length) return;

                        // Swap
                        const temp = newOrder[index];
                        newOrder[index] = newOrder[targetIndex];
                        newOrder[targetIndex] = temp;

                        handleUpdateSetting("homepageSectionOrder", newOrder);
                        localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                          ...storeSettings,
                          homepageSectionOrder: newOrder
                        }));
                      };

                      const handleToggleVisibility = (id: string, currentVisible: boolean) => {
                        const updatedSections = {
                          ...currentSectionsConfig,
                          [id]: {
                            ...(currentSectionsConfig[id] || { name: "" }),
                            visible: !currentVisible
                          }
                        };

                        handleUpdateSetting("homepageSections", updatedSections);
                        localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                          ...storeSettings,
                          homepageSections: updatedSections
                        }));
                      };

                      const handleRenameSection = (id: string, name: string) => {
                        const updatedSections = {
                          ...currentSectionsConfig,
                          [id]: {
                            ...(currentSectionsConfig[id] || { visible: true }),
                            name: name
                          }
                        };

                        handleUpdateSetting("homepageSections", updatedSections);
                        localStorage.setItem("keVICIO_admin_settings", JSON.stringify({
                          ...storeSettings,
                          homepageSections: updatedSections
                        }));
                      };

                      return (
                        <div className="flex flex-col gap-3">
                          {currentOrder.map((sectionId, index) => {
                            const sectionMeta = sectionsList.find(s => s.id === sectionId) || {
                              id: sectionId,
                              defaultName: sectionId.toUpperCase(),
                              desc: "Sección de Portada"
                            };
                            const config = currentSectionsConfig[sectionId] || { visible: true, name: "" };
                            const isVisible = config.visible !== false;

                            return (
                              <div
                                key={sectionId}
                                className={`p-4 border rounded-[16px] transition-all flex flex-col gap-3 bg-[#fbf9f8] ${
                                  isVisible 
                                    ? "border-brand-pink-light/60 hover:border-brand-pink" 
                                    : "border-gray-200 opacity-60 hover:opacity-80"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-brand-pink bg-brand-pink-light/30 px-2 py-0.5 rounded-[6px]">
                                      #{index + 1}
                                    </span>
                                    <div>
                                      <h4 className="font-serif italic text-sm font-bold text-charcoal">
                                        {config.name || sectionMeta.defaultName}
                                      </h4>
                                      <span className="font-mono text-[9px] text-muted-gray uppercase tracking-wider block">
                                        ID de Sección: {sectionId}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {/* Move Up */}
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => handleMoveSection(index, "up")}
                                      className="p-1.5 border border-[#c4c7c7] rounded-[8px] bg-white text-charcoal hover:bg-brand-pink-bg/30 hover:border-brand-pink disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-all"
                                      title="Subir Sección"
                                    >
                                      <ChevronUp size={14} />
                                    </button>

                                    {/* Move Down */}
                                    <button
                                      type="button"
                                      disabled={index === currentOrder.length - 1}
                                      onClick={() => handleMoveSection(index, "down")}
                                      className="p-1.5 border border-[#c4c7c7] rounded-[8px] bg-white text-charcoal hover:bg-brand-pink-bg/30 hover:border-brand-pink disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-all"
                                      title="Bajar Sección"
                                    >
                                      <ChevronDown size={14} />
                                    </button>

                                    {/* Toggle Visibility */}
                                    <button
                                      type="button"
                                      onClick={() => handleToggleVisibility(sectionId, isVisible)}
                                      className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer ${
                                        isVisible
                                          ? "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600"
                                          : "bg-gray-400 text-white border-gray-400 hover:bg-gray-500"
                                      }`}
                                    >
                                      {isVisible ? "✔ Visible" : "✖ Oculto"}
                                    </button>
                                  </div>
                                </div>

                                <p className="font-sans text-[11px] text-muted-gray leading-relaxed">
                                  {sectionMeta.desc}
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1 pt-2 border-t border-brand-pink-light/20">
                                  <div className="flex flex-col gap-1">
                                    <label className="font-sans text-[9px] font-bold uppercase tracking-wider text-muted-gray">
                                      Nombre Personalizado de Sección
                                    </label>
                                    <input
                                      type="text"
                                      value={config.name || ""}
                                      onChange={(e) => handleRenameSection(sectionId, e.target.value)}
                                      placeholder={`Sustituir "${sectionMeta.defaultName}"`}
                                      className="bg-white border border-[#c4c7c7] focus:border-brand-pink p-2 font-sans text-xs text-charcoal focus:outline-none rounded-[10px] transition-all"
                                    />
                                  </div>
                                  <div className="flex flex-col justify-end">
                                    <span className="font-sans text-[10px] text-muted-gray italic pb-2">
                                      {config.name ? (
                                        <span>Título modificado de la sección original.</span>
                                      ) : (
                                        <span>Usando el nombre por defecto del sistema sastre.</span>
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                </div>

              </div>

              {/* Right Side: Real-Time Live Preview Pane */}
              <div className="xl:col-span-5 flex flex-col gap-6">
                
                <div className="bg-white border border-[#c4c7c7] p-5 rounded-[18px] sticky top-6">
                  <div className="border-b border-brand-pink-light/30 pb-3 mb-4 flex items-center justify-between">
                    <span className="font-sans text-[10px] tracking-widest text-brand-pink font-bold flex items-center gap-1">
                      <Sparkles size={11} className="animate-spin duration-300" /> VISTA PREVIA EN TIEMPO REAL
                    </span>
                    <span className="font-mono text-[9px] text-muted-gray">ESTADO: SINCRONIZADO</span>
                  </div>

                  {/* Simulator container */}
                  <div className="border border-brand-pink-light/50 rounded-[14px] overflow-hidden bg-brand-pink-bg/15 p-4 flex flex-col gap-6 select-none shadow-inner">
                    
                    {/* Simulator Header */}
                    <div className="flex justify-between items-center pb-2 border-b border-brand-pink-light/25">
                      <span className="font-serif italic text-xs font-bold text-charcoal">{storeSettings.storeName}</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-brand-pink rounded-full" />
                        <span className="w-1.5 h-1.5 bg-brand-pink-light rounded-full" />
                      </div>
                    </div>

                    {/* Simulated Hero Banner */}
                    <div className="aspect-[16/9] w-full rounded-[10px] overflow-hidden relative bg-charcoal flex flex-col justify-end p-4 border border-brand-pink-light/20">
                      <img 
                        src={storeSettings.heroImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuAnBvD9pUoT942YnAtvV05D6n_2qE3IqB9DInbS-pGzB5-707S-fQe1n_Lms0L-g9-q5jL7H2Zk"} 
                        alt="Simulated hero" 
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
                      
                      <div className="relative flex flex-col gap-1 z-10 text-white">
                        <span className="font-sans text-[8px] tracking-widest text-brand-pink-light uppercase font-semibold">
                          {storeSettings.heroSubtitle || "EL ESTUDIO DE ARCHIVO / VOL. III"}
                        </span>
                        <h4 className="font-serif text-sm italic font-medium leading-tight max-w-[90%] text-white">
                          {storeSettings.heroTitle || "Una exploración de la permanencia."}
                        </h4>
                        <p className="font-sans text-[9px] text-white/70 line-clamp-2 leading-relaxed font-light mt-0.5">
                          {storeSettings.heroDescription || "Siluetas refinadas y textiles de herencia."}
                        </p>
                      </div>
                    </div>

                    {/* Simulated Featured Section */}
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-baseline">
                        <span className="font-serif text-xs font-bold italic text-charcoal">Prendas de Portada</span>
                        <span className="font-sans text-[8px] text-muted-gray uppercase">Ver catálogo</span>
                      </div>

                      {(storeSettings.featuredProductIds || []).length === 0 ? (
                        <div className="p-4 border border-dashed border-brand-pink-light/50 rounded-[10px] text-center bg-white">
                          <span className="font-sans text-[10px] text-muted-gray italic">Sin destacados</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          {(storeSettings.featuredProductIds || []).slice(0, 4).map((id: string) => {
                            const prod = products.find(p => p.id === id);
                            if (!prod) return null;
                            return (
                              <div key={`sim-card-${prod.id}`} className="bg-white border border-brand-pink-light/30 p-1.5 rounded-[12px] flex flex-col gap-1.5 shadow-sm">
                                <div className="aspect-[3/4] w-full rounded-[8px] overflow-hidden bg-brand-pink-bg relative">
                                  {prod.isSale && (
                                    <span className="absolute top-1 left-1 bg-brand-pink text-white font-sans text-[7px] font-bold uppercase px-1 rounded-full shadow-xs">
                                      Sale
                                    </span>
                                  )}
                                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex flex-col gap-0.5 px-0.5">
                                  <span className="font-serif italic text-[9px] font-bold text-charcoal leading-none block truncate">{prod.name}</span>
                                  <span className="font-sans text-[8px] text-brand-pink font-semibold leading-none">{prod.price} {storeSettings.currency}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <p className="font-sans text-[10px] text-muted-gray italic text-center mt-2 leading-normal">
                      Los cambios se guardan de forma instantánea en la base de datos de simulación local. Haz clic en "Ajustes Tienda" para configuraciones globales adicionales.
                    </p>

                  </div>
                </div>

              </div>
            </div>
          )}

          {/* MODULE: SYSTEM DIAGNOSTIC */}
          {activeTab === "system" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-[#c4c7c7] p-5 bg-white flex flex-col gap-3 rounded-xs">
                  <span className="font-sans text-[10px] tracking-widest text-muted-gray uppercase font-bold flex items-center gap-1.5">
                    <Database size={12} /> Proveedor de Base de Datos
                  </span>

                  <div className="flex items-center gap-2 mt-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${useAuth().isSupabaseMode ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                    <span className="font-sans text-xs font-semibold text-charcoal">
                      {useAuth().isSupabaseMode ? "Supabase Auth Conectado" : "Simulador Sandbox Local"}
                    </span>
                  </div>

                  <p className="font-sans text-[11px] text-muted-gray leading-normal">
                    {useAuth().isSupabaseMode
                      ? "La base de datos y la sesión están conectadas de manera bidireccional y robusta a Supabase Cloud."
                      : "El sistema está simulando las llamadas de backend utilizando localState persistido de manera inteligente en localStorage. Esto permite probar el 100% de la funcionalidad de compra, cambios de roles, adición de prendas y cupones de forma inmediata en la demo."}
                  </p>
                </div>

                <div className="border border-[#c4c7c7] p-5 bg-white flex flex-col gap-3 rounded-xs">
                  <span className="font-sans text-[10px] tracking-widest text-muted-gray uppercase font-bold flex items-center gap-1.5">
                    <Sliders size={12} /> Estado de Componentes de Archivo
                  </span>

                  <div className="space-y-2.5 mt-1 text-xs">
                    {[
                      { item: "Control de Roles Jerárquicos", state: "ACTIVO" },
                      { item: "Motor de Cupones y Descuentos", state: "SOPORTADO" },
                      { item: "Fulfillment de Órdenes", state: "DISPONIBLE" },
                      { item: "Sincronizador Sastre de Tienda", state: "HABILITADO" }
                    ].map((comp, idx) => (
                      <div key={idx} className="flex items-center justify-between text-charcoal border-b border-[#c4c7c7]/20 pb-1.5">
                        <span className="font-sans">{comp.item}</span>
                        <span className="font-mono text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                          <Check size={11} /> {comp.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ========================================================================= */}
      {/* ALL OVERLAY MODALS & DIALOGS */}
      {/* ========================================================================= */}

      {/* MODAL: ADD PRODUCT */}
      {isAddProductOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-3xl p-6 md:p-8 rounded-xs shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-4 mb-4">
              <h3 className="font-serif italic text-xl text-charcoal">Dar de Alta Nueva Prenda</h3>
              <button onClick={() => setIsAddProductOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-6 text-xs">
              
              {/* DUAL COLUMN GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* LEFT COLUMN: GENERAL INFO & SEO */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold uppercase text-charcoal">Nombre de la Prenda</label>
                    <input
                      type="text"
                      value={prodName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProdName(val);
                        // Auto-sync slug if empty or matching old slug
                        setProdSEOSlug(slugify(val));
                        setProdSEOTitle(`${val} - Prenda de Archivo | KeVICIO`);
                      }}
                      placeholder="Ej. Saco Sastrero de Lino"
                      className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal">Precio Regular (€)</label>
                      <input
                        type="number"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="250"
                        className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal">Colección / Categoría</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.id})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Toggle Sale and Discount */}
                  <div className="border border-[#c4c7c7]/40 p-3 bg-cream/20 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="addProdIsSale"
                        checked={prodIsSale}
                        onChange={(e) => setProdIsSale(e.target.checked)}
                        className="h-4 w-4"
                      />
                      <label htmlFor="addProdIsSale" className="font-semibold uppercase text-charcoal cursor-pointer select-none">
                        Vigente en Rebajas
                      </label>
                    </div>

                    {prodIsSale && (
                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold uppercase text-charcoal">Precio de Oferta (€)</label>
                        <input
                          type="number"
                          value={prodDiscount}
                          onChange={(e) => setProdDiscount(e.target.value)}
                          placeholder="Ej. 190"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                          required={prodIsSale}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold uppercase text-charcoal">Descripción Corta</label>
                    <textarea
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Describe la materialidad, caídas y origen..."
                      rows={2}
                      className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                    />
                  </div>

                  {/* INVENTORY FIELDS (STOCK, SKU, BARCODE) */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-1.5">
                      <Sliders size={13} className="text-charcoal" />
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Inventario & Control</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Stock Total</label>
                        <input
                          type="number"
                          value={prodStock}
                          onChange={(e) => setProdStock(e.target.value)}
                          placeholder="10"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                          required
                          min="0"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Código SKU</label>
                        <input
                          type="text"
                          value={prodSKU}
                          onChange={(e) => setProdSKU(e.target.value)}
                          placeholder="KEV-12345"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Código de Barras</label>
                        <input
                          type="text"
                          value={prodBarcode}
                          onChange={(e) => setProdBarcode(e.target.value)}
                          placeholder="Opcional"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Optimización SEO */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-1.5">
                      <Globe size={13} className="text-charcoal" />
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Metadatos SEO</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal flex justify-between">
                        <span>Meta Título (Google)</span>
                        <span className="text-[9px] text-muted-gray">{prodSEOTitle.length}/70</span>
                      </label>
                      <input
                        type="text"
                        value={prodSEOTitle}
                        onChange={(e) => setProdSEOTitle(e.target.value)}
                        placeholder="Título para buscadores"
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                        maxLength={70}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal flex justify-between">
                        <span>Meta Descripción</span>
                        <span className="text-[9px] text-muted-gray">{prodSEODesc.length}/160</span>
                      </label>
                      <textarea
                        value={prodSEODesc}
                        onChange={(e) => setProdSEODesc(e.target.value)}
                        placeholder="Resumen del producto en Google..."
                        rows={2}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                        maxLength={160}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal">Ruta URL / Slug</label>
                      <div className="flex items-center gap-1 bg-white border border-[#c4c7c7] p-2 rounded-xs text-[10px] text-muted-gray select-none">
                        <span className="shrink-0 text-muted-gray/75">/product/</span>
                        <input
                          type="text"
                          value={prodSEOSlug}
                          onChange={(e) => setProdSEOSlug(slugify(e.target.value))}
                          placeholder="saco-lino"
                          className="bg-transparent border-none p-0 focus:outline-none text-charcoal font-semibold w-full focus:ring-0 text-[10px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* CONFIGURACIÓN DE PORTADA Y VISIBILIDAD (HOMEPAGE SETTINGS) */}
                  <div className="bg-[#FFF7FA] border border-[#c4c7c7] p-4 flex flex-col gap-4 rounded-[12px] shadow-xs">
                    <div className="flex items-center gap-1.5 border-b border-brand-pink-light/30 pb-2">
                      <span className="p-1.5 bg-brand-pink-light rounded-full text-brand-pink">
                        <Sparkles size={12} className="animate-pulse" />
                      </span>
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Ajustes de Portada y Visibilidad</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Display Position */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Posición en Portada</label>
                        <select
                          value={prodHomepagePosition}
                          onChange={(e) => setProdHomepagePosition(e.target.value)}
                          className="bg-white border border-[#c4c7c7] p-2 font-sans text-xs text-charcoal focus:outline-none focus:border-brand-pink rounded-[8px]"
                        >
                          <option value="Homepage Hero">Héroe de Portada (Hero Banner)</option>
                          <option value="Featured Products">Prendas Destacadas (Featured)</option>
                          <option value="New Arrivals">Nuevas Incorporaciones (New Arrivals)</option>
                          <option value="Seasonal Collection">Colección de Temporada (Seasonal)</option>
                          <option value="Best Sellers">Los Más Vendidos (Best Sellers)</option>
                          <option value="Promotions">Ofertas y Promociones (Promotions)</option>
                          <option value="Recommended Products">Recomendados para Ti (Recommended)</option>
                          <option value="Clearance">Liquidación Final (Clearance)</option>
                          <option value="Hidden from Homepage">No Mostrar en Portada (Hidden)</option>
                        </select>
                      </div>

                      {/* Display Priority */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Prioridad / Orden</label>
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={prodDisplayPriority}
                          onChange={(e) => setProdDisplayPriority(e.target.value)}
                          className="bg-white border border-[#c4c7c7] p-2 font-sans text-xs text-charcoal focus:outline-none focus:border-brand-pink rounded-[8px]"
                          placeholder="p. ej. 1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {/* Season Toggle */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Colección de Temporada</label>
                        <div className="flex flex-wrap gap-1 bg-white border border-[#c4c7c7] p-1 rounded-[8px]">
                          {["Summer", "Autumn", "Winter", "Spring", "All Seasons"].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setProdSeason(s)}
                              className={`flex-1 text-[9px] font-semibold tracking-wider uppercase py-1.5 rounded-[6px] transition-all cursor-pointer ${
                                prodSeason === s
                                  ? "bg-brand-pink text-white"
                                  : "bg-transparent text-muted-gray hover:text-charcoal"
                              }`}
                            >
                              {s === "Summer" ? "Verano" : s === "Autumn" ? "Otoño" : s === "Winter" ? "Invierno" : s === "Spring" ? "Primavera" : "Todas"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Toggles (Featured Product, On Sale) */}
                    <div className="grid grid-cols-2 gap-4 border-t border-brand-pink-light/25 pt-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="prodFeaturedChk"
                          checked={prodHomepagePosition === "Featured Products"}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setProdHomepagePosition("Featured Products");
                            } else {
                              setProdHomepagePosition("Recommended Products");
                            }
                          }}
                          className="h-4 w-4 text-brand-pink border-brand-pink-light rounded-sm focus:ring-brand-pink"
                        />
                        <label htmlFor="prodFeaturedChk" className="font-sans text-[10px] font-bold uppercase text-charcoal cursor-pointer select-none">
                          ✔ Destacar Producto
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="prodOnSaleChk"
                          checked={prodIsSale}
                          onChange={(e) => setProdIsSale(e.target.checked)}
                          className="h-4 w-4 text-brand-pink border-brand-pink-light rounded-sm focus:ring-brand-pink"
                        />
                        <label htmlFor="prodOnSaleChk" className="font-sans text-[10px] font-bold uppercase text-charcoal cursor-pointer select-none">
                          ✔ On Sale (En Oferta)
                        </label>
                      </div>
                    </div>

                    {/* Visibility Switches */}
                    <div className="border-t border-brand-pink-light/25 pt-2.5 flex flex-col gap-2">
                      <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-muted-gray">Configurar Visibilidad</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisStore"
                            checked={prodVisibleInStore}
                            onChange={(e) => setProdVisibleInStore(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisStore" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Tienda
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisHome"
                            checked={prodVisibleOnHomepage}
                            onChange={(e) => setProdVisibleOnHomepage(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisHome" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Portada
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisSearch"
                            checked={prodVisibleInSearch}
                            onChange={(e) => setProdVisibleInSearch(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisSearch" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Buscador
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisCol"
                            checked={prodShowInCollections}
                            onChange={(e) => setProdShowInCollections(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisCol" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Mostrar en Colecciones
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* LIVE HOMEPAGE PREVIEW INDICATOR */}
                    <div className="bg-white border border-brand-pink-light/35 rounded-[8px] p-2 text-center text-[10px] text-muted-gray italic">
                      Ubicación de Portada: <strong className="text-brand-pink font-semibold uppercase">{prodHomepagePosition === "Hidden from Homepage" ? "Ninguno (Oculto)" : prodHomepagePosition}</strong> en orden <strong className="text-brand-pink font-semibold">{prodDisplayPriority}</strong>.
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: IMAGES, COLORS & VARIANTS */}
                <div className="space-y-4">
                  {/* NATIVE IMAGE UPLOADER */}
                  <ImageUploader
                    id="add-product-image-uploader"
                    images={prodImages}
                    onChange={setProdImages}
                  />

                  {/* SIZES & COLORS CONFIG */}
                  <div className="grid grid-cols-1 gap-4">
                    {/* Sizes Selection */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal font-bold">Tallas Disponibles</label>
                      <div className="flex flex-wrap gap-1.5">
                        {["XS", "S", "M", "L", "XL", "XXL", "Única"].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleSizeToggle(sz)}
                            className={`px-2.5 py-1 font-sans text-[10px] font-semibold border transition-all cursor-pointer rounded-xs ${
                              prodSizes.includes(sz)
                                ? "bg-charcoal text-cream border-charcoal"
                                : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Colors Management */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal font-bold">Colores Disponibles</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ej. Azul, Blanco, Gris"
                          id="newColorInput"
                          className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal flex-1 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const target = e.currentTarget;
                              handleAddColor(target.value);
                              target.value = "";
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const input = document.getElementById("newColorInput") as HTMLInputElement;
                            if (input) {
                              handleAddColor(input.value);
                              input.value = "";
                            }
                          }}
                          className="bg-charcoal text-cream px-3 py-2 text-[10px] uppercase font-bold tracking-wider hover:opacity-90 rounded-xs cursor-pointer"
                        >
                          Agregar
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {prodColors.map((col) => (
                          <span key={col} className="bg-cream border border-[#c4c7c7]/60 px-2 py-0.5 text-[10px] font-sans font-medium text-charcoal rounded-full flex items-center gap-1">
                            {col}
                            <button
                              type="button"
                              onClick={() => handleRemoveColor(col)}
                              className="text-muted-gray hover:text-red-500 font-bold text-xs shrink-0 cursor-pointer"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* VARIANTS GRID */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-2.5">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold uppercase text-charcoal font-bold">Inventario por Variante</label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateVariants}
                        className="text-emerald-700 hover:text-emerald-900 font-bold text-[9px] uppercase tracking-wider underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles size={11} /> Autogenerar
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-gray leading-tight">
                      Control de inventario independiente para cada combinación física.
                    </p>

                    <div className="max-h-[160px] overflow-y-auto space-y-1.5 border border-[#c4c7c7]/20 rounded-xs p-2 bg-white">
                      {prodVariants.length === 0 ? (
                        <div className="text-center py-6 text-muted-gray text-[10px] italic">
                          Sin variantes. Haz clic en "Autogenerar" para crearlas al instante.
                        </div>
                      ) : (
                        <table className="w-full text-left text-[10px] border-collapse">
                          <thead>
                            <tr className="border-b border-[#c4c7c7]/20 font-bold text-charcoal text-[9px] uppercase">
                              <th className="py-1">Talle</th>
                              <th className="py-1">Color</th>
                              <th className="py-1 w-20">Inventario</th>
                              <th className="py-1 text-right w-10">Eliminar</th>
                            </tr>
                          </thead>
                          <tbody>
                            {prodVariants.map((v) => (
                              <tr key={v.id} className="border-b border-[#c4c7c7]/10 hover:bg-cream/20">
                                <td className="py-1">
                                  <select
                                    value={v.size}
                                    onChange={(e) => handleVariantChange(v.id, "size", e.target.value)}
                                    className="bg-cream/20 border border-transparent hover:border-[#c4c7c7] px-1 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                                  >
                                    {prodSizes.map((sz) => (
                                      <option key={sz} value={sz}>{sz}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-1">
                                  <select
                                    value={v.color}
                                    onChange={(e) => handleVariantChange(v.id, "color", e.target.value)}
                                    className="bg-cream/20 border border-transparent hover:border-[#c4c7c7] px-1 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                                  >
                                    {prodColors.map((col) => (
                                      <option key={col} value={col}>{col}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={v.stock}
                                    onChange={(e) => handleVariantChange(v.id, "stock", e.target.value)}
                                    className="bg-cream/30 border border-[#c4c7c7] w-16 px-1.5 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal font-semibold text-[10px]"
                                  />
                                </td>
                                <td className="py-1 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveVariant(v.id)}
                                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="border border-[#c4c7c7] hover:border-charcoal text-charcoal py-1.5 text-[9px] font-bold tracking-wider uppercase rounded-xs transition-colors cursor-pointer"
                    >
                      + Añadir Variante Manual
                    </button>
                  </div>

                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id="addProdIsNew"
                      checked={prodIsNew}
                      onChange={(e) => setProdIsNew(e.target.checked)}
                      className="h-4 w-4"
                    />
                    <label htmlFor="addProdIsNew" className="font-semibold uppercase text-charcoal cursor-pointer select-none">
                      Marcar como "Nueva Pieza"
                    </label>
                  </div>
                </div>
              </div>

              {/* ACTION FOOTER */}
              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3.5 mt-2 hover:opacity-95 transition-opacity cursor-pointer w-full"
              >
                Guardar Prenda en Catálogo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PRODUCT */}
      {isEditProductOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-3xl p-6 md:p-8 rounded-xs shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-4 mb-4">
              <h3 className="font-serif italic text-xl text-charcoal">Editar Prenda: {selectedProduct.name}</h3>
              <button onClick={() => setIsEditProductOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateProductSubmit} className="flex flex-col gap-6 text-xs">
              
              {/* DUAL COLUMN GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* LEFT COLUMN: GENERAL INFO & SEO */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold uppercase text-charcoal">Nombre de la Prenda</label>
                    <input
                      type="text"
                      value={prodName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProdName(val);
                        // Auto-sync slug if empty or matching old slug
                        setProdSEOSlug(slugify(val));
                        setProdSEOTitle(`${val} - Prenda de Archivo | KeVICIO`);
                      }}
                      placeholder="Ej. Saco Sastrero de Lino"
                      className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal">Precio Regular (€)</label>
                      <input
                        type="number"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="250"
                        className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal">Colección / Categoría</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.id})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Toggle Sale and Discount */}
                  <div className="border border-[#c4c7c7]/40 p-3 bg-cream/20 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="editProdIsSale"
                        checked={prodIsSale}
                        onChange={(e) => setProdIsSale(e.target.checked)}
                        className="h-4 w-4"
                      />
                      <label htmlFor="editProdIsSale" className="font-semibold uppercase text-charcoal cursor-pointer select-none">
                        Vigente en Rebajas
                      </label>
                    </div>

                    {prodIsSale && (
                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold uppercase text-charcoal">Precio de Oferta (€)</label>
                        <input
                          type="number"
                          value={prodDiscount}
                          onChange={(e) => setProdDiscount(e.target.value)}
                          placeholder="Ej. 190"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                          required={prodIsSale}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold uppercase text-charcoal">Descripción Corta</label>
                    <textarea
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Describe la materialidad, caídas y origen..."
                      rows={2}
                      className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                    />
                  </div>

                  {/* INVENTORY FIELDS (STOCK, SKU, BARCODE) */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-1.5">
                      <Sliders size={13} className="text-charcoal" />
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Inventario & Control</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Stock Total</label>
                        <input
                          type="number"
                          value={prodStock}
                          onChange={(e) => setProdStock(e.target.value)}
                          placeholder="10"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                          required
                          min="0"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Código SKU</label>
                        <input
                          type="text"
                          value={prodSKU}
                          onChange={(e) => setProdSKU(e.target.value)}
                          placeholder="KEV-12345"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="font-semibold text-charcoal text-xs">Código de Barras</label>
                        <input
                          type="text"
                          value={prodBarcode}
                          onChange={(e) => setProdBarcode(e.target.value)}
                          placeholder="Opcional"
                          className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Optimización SEO */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-3">
                    <div className="flex items-center gap-1.5">
                      <Globe size={13} className="text-charcoal" />
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Metadatos SEO</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal flex justify-between">
                        <span>Meta Título (Google)</span>
                        <span className="text-[9px] text-muted-gray">{prodSEOTitle.length}/70</span>
                      </label>
                      <input
                        type="text"
                        value={prodSEOTitle}
                        onChange={(e) => setProdSEOTitle(e.target.value)}
                        placeholder="Título para buscadores"
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                        maxLength={70}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal flex justify-between">
                        <span>Meta Descripción</span>
                        <span className="text-[9px] text-muted-gray">{prodSEODesc.length}/160</span>
                      </label>
                      <textarea
                        value={prodSEODesc}
                        onChange={(e) => setProdSEODesc(e.target.value)}
                        placeholder="Resumen del producto en Google..."
                        rows={2}
                        className="bg-white border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                        maxLength={160}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-charcoal">Ruta URL / Slug</label>
                      <div className="flex items-center gap-1 bg-white border border-[#c4c7c7] p-2 rounded-xs text-[10px] text-muted-gray select-none">
                        <span className="shrink-0 text-muted-gray/75">/product/</span>
                        <input
                          type="text"
                          value={prodSEOSlug}
                          onChange={(e) => setProdSEOSlug(slugify(e.target.value))}
                          placeholder="saco-lino"
                          className="bg-transparent border-none p-0 focus:outline-none text-charcoal font-semibold w-full focus:ring-0 text-[10px]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* CONFIGURACIÓN DE PORTADA Y VISIBILIDAD (HOMEPAGE SETTINGS) */}
                  <div className="bg-[#FFF7FA] border border-[#c4c7c7] p-4 flex flex-col gap-4 rounded-[12px] shadow-xs">
                    <div className="flex items-center gap-1.5 border-b border-brand-pink-light/30 pb-2">
                      <span className="p-1.5 bg-brand-pink-light rounded-full text-brand-pink">
                        <Sparkles size={12} className="animate-pulse" />
                      </span>
                      <span className="font-bold uppercase text-charcoal text-[10px] tracking-wider">Ajustes de Portada y Visibilidad</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Display Position */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Posición en Portada</label>
                        <select
                          value={prodHomepagePosition}
                          onChange={(e) => setProdHomepagePosition(e.target.value)}
                          className="bg-white border border-[#c4c7c7] p-2 font-sans text-xs text-charcoal focus:outline-none focus:border-brand-pink rounded-[8px]"
                        >
                          <option value="Homepage Hero">Héroe de Portada (Hero Banner)</option>
                          <option value="Featured Products">Prendas Destacadas (Featured)</option>
                          <option value="New Arrivals">Nuevas Incorporaciones (New Arrivals)</option>
                          <option value="Seasonal Collection">Colección de Temporada (Seasonal)</option>
                          <option value="Best Sellers">Los Más Vendidos (Best Sellers)</option>
                          <option value="Promotions">Ofertas y Promociones (Promotions)</option>
                          <option value="Recommended Products">Recomendados para Ti (Recommended)</option>
                          <option value="Clearance">Liquidación Final (Clearance)</option>
                          <option value="Hidden from Homepage">No Mostrar en Portada (Hidden)</option>
                        </select>
                      </div>

                      {/* Display Priority */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Prioridad / Orden</label>
                        <input
                          type="number"
                          min="1"
                          max="999"
                          value={prodDisplayPriority}
                          onChange={(e) => setProdDisplayPriority(e.target.value)}
                          className="bg-white border border-[#c4c7c7] p-2 font-sans text-xs text-charcoal focus:outline-none focus:border-brand-pink rounded-[8px]"
                          placeholder="p. ej. 1"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      {/* Season Toggle */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-charcoal">Colección de Temporada</label>
                        <div className="flex flex-wrap gap-1 bg-white border border-[#c4c7c7] p-1 rounded-[8px]">
                          {["Summer", "Autumn", "Winter", "Spring", "All Seasons"].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setProdSeason(s)}
                              className={`flex-1 text-[9px] font-semibold tracking-wider uppercase py-1.5 rounded-[6px] transition-all cursor-pointer ${
                                prodSeason === s
                                  ? "bg-brand-pink text-white"
                                  : "bg-transparent text-muted-gray hover:text-charcoal"
                              }`}
                            >
                              {s === "Summer" ? "Verano" : s === "Autumn" ? "Otoño" : s === "Winter" ? "Invierno" : s === "Spring" ? "Primavera" : "Todas"}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Toggles (Featured Product, On Sale) */}
                    <div className="grid grid-cols-2 gap-4 border-t border-brand-pink-light/25 pt-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="prodFeaturedChkEdit"
                          checked={prodHomepagePosition === "Featured Products"}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setProdHomepagePosition("Featured Products");
                            } else {
                              setProdHomepagePosition("Recommended Products");
                            }
                          }}
                          className="h-4 w-4 text-brand-pink border-brand-pink-light rounded-sm focus:ring-brand-pink"
                        />
                        <label htmlFor="prodFeaturedChkEdit" className="font-sans text-[10px] font-bold uppercase text-charcoal cursor-pointer select-none">
                          ✔ Destacar Producto
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="prodOnSaleChkEdit"
                          checked={prodIsSale}
                          onChange={(e) => setProdIsSale(e.target.checked)}
                          className="h-4 w-4 text-brand-pink border-brand-pink-light rounded-sm focus:ring-brand-pink"
                        />
                        <label htmlFor="prodOnSaleChkEdit" className="font-sans text-[10px] font-bold uppercase text-charcoal cursor-pointer select-none">
                          ✔ On Sale (En Oferta)
                        </label>
                      </div>
                    </div>

                    {/* Visibility Switches */}
                    <div className="border-t border-brand-pink-light/25 pt-2.5 flex flex-col gap-2">
                      <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-muted-gray">Configurar Visibilidad</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisStoreEdit"
                            checked={prodVisibleInStore}
                            onChange={(e) => setProdVisibleInStore(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisStoreEdit" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Tienda
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisHomeEdit"
                            checked={prodVisibleOnHomepage}
                            onChange={(e) => setProdVisibleOnHomepage(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisHomeEdit" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Portada
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisSearchEdit"
                            checked={prodVisibleInSearch}
                            onChange={(e) => setProdVisibleInSearch(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisSearchEdit" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Visible en Buscador
                          </label>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="prodVisColEdit"
                            checked={prodShowInCollections}
                            onChange={(e) => setProdShowInCollections(e.target.checked)}
                            className="h-3.5 w-3.5 text-brand-pink border-brand-pink-light rounded-sm"
                          />
                          <label htmlFor="prodVisColEdit" className="font-sans text-[9px] font-semibold text-charcoal cursor-pointer">
                            Mostrar en Colecciones
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* LIVE HOMEPAGE PREVIEW INDICATOR */}
                    <div className="bg-white border border-brand-pink-light/35 rounded-[8px] p-2 text-center text-[10px] text-muted-gray italic">
                      Ubicación de Portada: <strong className="text-brand-pink font-semibold uppercase">{prodHomepagePosition === "Hidden from Homepage" ? "Ninguno (Oculto)" : prodHomepagePosition}</strong> en orden <strong className="text-brand-pink font-semibold">{prodDisplayPriority}</strong>.
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: IMAGES, COLORS & VARIANTS */}
                <div className="space-y-4">
                  {/* NATIVE IMAGE UPLOADER */}
                  <ImageUploader
                    id="edit-product-image-uploader"
                    images={prodImages}
                    onChange={setProdImages}
                  />

                  {/* SIZES & COLORS CONFIG */}
                  <div className="grid grid-cols-1 gap-4">
                    {/* Sizes Selection */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal font-bold">Tallas Disponibles</label>
                      <div className="flex flex-wrap gap-1.5">
                        {["XS", "S", "M", "L", "XL", "XXL", "Única"].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleSizeToggle(sz)}
                            className={`px-2.5 py-1 font-sans text-[10px] font-semibold border transition-all cursor-pointer rounded-xs ${
                              prodSizes.includes(sz)
                                ? "bg-charcoal text-cream border-charcoal"
                                : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Colors Management */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold uppercase text-charcoal font-bold">Colores Disponibles</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ej. Azul, Blanco, Gris"
                          id="editNewColorInput"
                          className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal flex-1 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const target = e.currentTarget;
                              handleAddColor(target.value);
                              target.value = "";
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const input = document.getElementById("editNewColorInput") as HTMLInputElement;
                            if (input) {
                              handleAddColor(input.value);
                              input.value = "";
                            }
                          }}
                          className="bg-charcoal text-cream px-3 py-2 text-[10px] uppercase font-bold tracking-wider hover:opacity-90 rounded-xs cursor-pointer"
                        >
                          Agregar
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {prodColors.map((col) => (
                          <span key={col} className="bg-cream border border-[#c4c7c7]/60 px-2 py-0.5 text-[10px] font-sans font-medium text-charcoal rounded-full flex items-center gap-1">
                            {col}
                            <button
                              type="button"
                              onClick={() => handleRemoveColor(col)}
                              className="text-muted-gray hover:text-red-500 font-bold text-xs shrink-0 cursor-pointer"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* VARIANTS GRID */}
                  <div className="border border-[#c4c7c7]/40 p-3.5 bg-cream/10 rounded-xs flex flex-col gap-2.5">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold uppercase text-charcoal font-bold">Inventario por Variante</label>
                      <button
                        type="button"
                        onClick={handleAutoGenerateVariants}
                        className="text-emerald-700 hover:text-emerald-900 font-bold text-[9px] uppercase tracking-wider underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles size={11} /> Autogenerar
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-gray leading-tight">
                      Control de inventario independiente para cada combinación física.
                    </p>

                    <div className="max-h-[160px] overflow-y-auto space-y-1.5 border border-[#c4c7c7]/20 rounded-xs p-2 bg-white">
                      {prodVariants.length === 0 ? (
                        <div className="text-center py-6 text-muted-gray text-[10px] italic">
                          Sin variantes. Haz clic en "Autogenerar" para crearlas al instante.
                        </div>
                      ) : (
                        <table className="w-full text-left text-[10px] border-collapse">
                          <thead>
                            <tr className="border-b border-[#c4c7c7]/20 font-bold text-charcoal text-[9px] uppercase">
                              <th className="py-1">Talle</th>
                              <th className="py-1">Color</th>
                              <th className="py-1 w-20">Inventario</th>
                              <th className="py-1 text-right w-10">Eliminar</th>
                            </tr>
                          </thead>
                          <tbody>
                            {prodVariants.map((v) => (
                              <tr key={v.id} className="border-b border-[#c4c7c7]/10 hover:bg-cream/20">
                                <td className="py-1">
                                  <select
                                    value={v.size}
                                    onChange={(e) => handleVariantChange(v.id, "size", e.target.value)}
                                    className="bg-cream/20 border border-transparent hover:border-[#c4c7c7] px-1 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                                  >
                                    {prodSizes.map((sz) => (
                                      <option key={sz} value={sz}>{sz}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-1">
                                  <select
                                    value={v.color}
                                    onChange={(e) => handleVariantChange(v.id, "color", e.target.value)}
                                    className="bg-cream/20 border border-transparent hover:border-[#c4c7c7] px-1 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                                  >
                                    {prodColors.map((col) => (
                                      <option key={col} value={col}>{col}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-1">
                                  <input
                                    type="number"
                                    min="0"
                                    value={v.stock}
                                    onChange={(e) => handleVariantChange(v.id, "stock", e.target.value)}
                                    className="bg-cream/30 border border-[#c4c7c7] w-16 px-1.5 py-0.5 focus:outline-none focus:border-charcoal rounded-xs text-charcoal font-semibold text-[10px]"
                                  />
                                </td>
                                <td className="py-1 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveVariant(v.id)}
                                    className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleAddVariant}
                      className="border border-[#c4c7c7] hover:border-charcoal text-charcoal py-1.5 text-[9px] font-bold tracking-wider uppercase rounded-xs transition-colors cursor-pointer"
                    >
                      + Añadir Variante Manual
                    </button>
                  </div>

                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id="editProdIsNew"
                      checked={prodIsNew}
                      onChange={(e) => setProdIsNew(e.target.checked)}
                      className="h-4 w-4"
                    />
                    <label htmlFor="editProdIsNew" className="font-semibold uppercase text-charcoal cursor-pointer select-none">
                      Marcar como "Nueva Pieza"
                    </label>
                  </div>
                </div>
              </div>

              {/* ACTION FOOTER */}
              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3.5 mt-2 hover:opacity-95 transition-opacity cursor-pointer w-full"
              >
                Actualizar Prenda
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CATEGORY */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-md p-6 rounded-xs shadow-xl">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-3 mb-4">
              <h3 className="font-serif italic text-lg text-charcoal">Crear Nueva Colección</h3>
              <button onClick={() => setIsAddCategoryOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCategorySubmit} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Identificador de Filtro / ID</label>
                <input
                  type="text"
                  value={catId}
                  onChange={(e) => setCatId(e.target.value)}
                  placeholder="Ej. Camperas, Buzos, Accesorios"
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Título Público de Colección</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Ej. Camperas y Cuero de Archivo"
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Descripción de la Línea</label>
                <textarea
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Cortes fluidos y lonas rústicas..."
                  rows={2}
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <ImageUploader
                  id="add-category-image-uploader"
                  images={catImage ? [catImage] : []}
                  onChange={(imgs) => setCatImage(imgs[0] || "")}
                  maxImages={1}
                  label="Imagen de Colección"
                />
              </div>

              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 mt-1 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Dar de Alta Colección
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT CATEGORY */}
      {isEditCategoryOpen && selectedCategory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-md p-6 rounded-xs shadow-xl">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-3 mb-4">
              <h3 className="font-serif italic text-lg text-charcoal">Editar Colección: {selectedCategory.name}</h3>
              <button onClick={() => setIsEditCategoryOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateCategorySubmit} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Identificador de Filtro / ID</label>
                <input
                  type="text"
                  value={catId}
                  disabled
                  className="bg-cream/10 border border-[#c4c7c7]/50 p-2 text-muted-gray/70 cursor-not-allowed rounded-xs"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Título Público de Colección</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Descripción de la Línea</label>
                <textarea
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  rows={2}
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <ImageUploader
                  id="edit-category-image-uploader"
                  images={catImage ? [catImage] : []}
                  onChange={(imgs) => setCatImage(imgs[0] || "")}
                  maxImages={1}
                  label="Imagen de Colección"
                />
              </div>

              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 mt-1 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Actualizar Colección
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REGISTER CUSTOMER */}
      {isAddCustomerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-sm p-6 rounded-xs shadow-xl">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-3 mb-4">
              <h3 className="font-serif italic text-lg text-charcoal">Dar de Alta Cliente CRM</h3>
              <button onClick={() => setIsAddCustomerOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Nombre y Apellido</label>
                <input
                  type="text"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Ej. Juan Pérez"
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Correo Electrónico</label>
                <input
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="juan@correo.com"
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Rol de Nivel</label>
                <select
                  value={custRole}
                  onChange={(e) => setCustRole(e.target.value as any)}
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                >
                  <option value="Cliente">Cliente Estándar</option>
                  <option value="Empleado">Staff de Soporte</option>
                  <option value="Administrador">Administrador Total</option>
                </select>
              </div>

              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 mt-1 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Inscribir Usuario
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD PROMO COUPON */}
      {isAddCouponOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-sm p-6 rounded-xs shadow-xl">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-3 mb-4">
              <h3 className="font-serif italic text-lg text-charcoal">Crear Código Promocional</h3>
              <button onClick={() => setIsAddCouponOpen(false)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePromoCode} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Código de Cupón (Ej. WINTER25)</label>
                <input
                  type="text"
                  value={promoCodeText}
                  onChange={(e) => setPromoCodeText(e.target.value.toUpperCase())}
                  placeholder="MÁX_15_LETRAS"
                  maxLength={15}
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal font-mono font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase text-charcoal">Tipo de Descuento</label>
                  <select
                    value={promoType}
                    onChange={(e) => setPromoType(e.target.value as any)}
                    className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal cursor-pointer"
                  >
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Monto Fijo</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold uppercase text-charcoal">Valor del Descuento</label>
                  <input
                    type="number"
                    value={promoVal}
                    onChange={(e) => setPromoVal(e.target.value)}
                    placeholder={promoType === "percentage" ? "15" : "50"}
                    className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold uppercase text-charcoal">Compra Mínima Requerida (€)</label>
                <input
                  type="number"
                  value={promoMinSpend}
                  onChange={(e) => setPromoMinSpend(e.target.value)}
                  placeholder="Dejar vacío para sin mínimo"
                  className="bg-cream/40 border border-[#c4c7c7] p-2 focus:outline-none focus:border-charcoal rounded-xs text-charcoal"
                />
              </div>

              <button
                type="submit"
                className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 mt-1 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Dar de Alta Cupón
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DIALOG: ORDER DETAILS */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
          <div className="bg-white border border-[#c4c7c7] w-full max-w-md p-6 rounded-xs shadow-xl flex flex-col gap-5">
            <div className="flex justify-between items-center border-b border-[#c4c7c7]/30 pb-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-muted-gray">{selectedOrderDetails.id}</span>
                <h3 className="font-serif italic text-lg text-charcoal mt-0.5">Ficha de Despacho Sastreado</h3>
              </div>
              <button onClick={() => setSelectedOrderDetails(null)} className="text-muted-gray hover:text-charcoal cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex flex-col gap-1">
                <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold">Cliente Receptor</span>
                <p className="font-sans font-semibold text-charcoal">{selectedOrderDetails.customer}</p>
                <p className="font-mono text-muted-gray">{selectedOrderDetails.email}</p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold">Dirección de Entrega</span>
                <p className="font-sans text-charcoal flex items-start gap-1">
                  <MapPin size={12} className="mt-0.5 text-muted-gray" />
                  {selectedOrderDetails.address || "Av. Alvear 1920, Recoleta, CABA"}
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold">Prendas de Archivo Adquiridas</span>
                <p className="font-mono text-charcoal bg-cream/50 p-2.5 border border-[#c4c7c7]/30 rounded-xs">
                  {selectedOrderDetails.items}
                </p>
              </div>

              <div className="flex justify-between items-baseline py-2.5 border-y border-[#c4c7c7]/30">
                <span className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold">Importe Neto</span>
                <strong className="font-serif text-lg text-charcoal">
                  {selectedOrderDetails.total.toFixed(2)} {storeSettings.currency}
                </strong>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-sans text-[9px] tracking-widest text-muted-gray uppercase font-bold">
                  Cambiar Estado de Despacho
                </label>
                <div className="flex gap-2">
                  {["Pendiente", "En Camino", "Entregado"].map((statusOpt) => (
                    <button
                      key={statusOpt}
                      disabled={selectedOrderDetails.status === statusOpt}
                      onClick={() => handleUpdateOrderStatus(selectedOrderDetails.id, statusOpt)}
                      className={`flex-1 py-2 text-[9px] font-bold tracking-wider uppercase border transition-all cursor-pointer rounded-xs ${
                        selectedOrderDetails.status === statusOpt
                          ? "bg-charcoal text-cream border-charcoal opacity-40 cursor-not-allowed"
                          : "bg-white text-muted-gray border-[#c4c7c7] hover:border-charcoal hover:text-charcoal"
                      }`}
                    >
                      {statusOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrderDetails(null)}
              className="bg-charcoal text-cream font-sans text-[10px] font-bold tracking-widest uppercase py-3 text-center cursor-pointer hover:opacity-95"
            >
              Cerrar Ficha
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
