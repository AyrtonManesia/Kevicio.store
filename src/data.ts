import { Product, Category } from "./types";

export const CATEGORIES: Category[] = [
  {
    id: "Jeans",
    name: "Jeans de Archivo",
    description: "Cortes atemporales e integridad estructural en denim seleccionado.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH"
  },
  {
    id: "Remeras",
    name: "Remeras de Algodón",
    description: "Corte boxy y gramajes excepcionales de tacto robusto.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDR7vGgObfWNF-lgZ8qR6FCPgd6DYEpHMPmHmLNPLjoPISbe50fjX0N3PgJ0OABrDQESEDrv6gAy5hlnVKb2TdwSSLLOp7KWhzRO5FxqoB0tmHoAGIy2VjKvMAAbwZ3roVgj7CZT9qk07hsGCXpnf0j_CW0yF8iT5YxnrymC1VmUQK-o01SiaNN0dpl0mVZ2F19_Tc1HmkmgXWfEao8wuD9UDC2WesBAtgfx7IAcW1eHhbjr3hloo5sx47C8nuKUQ3eMJXIldgy6pF8"
  },
  {
    id: "Camisas",
    name: "Camisas y Blusas",
    description: "Siluetas fluidas y popelinas estructuradas impecables.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBb4PSUE0rR4F3B82XA7nFay41j6VhNI867Zm5pqaj0bmBxh8tfFvb7jXtmGR65vJnHw_cL2BgZXN93uc4CDzObwK2a-GzlG2Kko36NzzLvKTX_KRvDr3MB1bc1tg7zWlSye_T47SM4idRHu0Y-MaZ__sbbayRK7E-x2lmY2W8mCBqaq2yInrGhyj097qpHknS1kOF6DrwT1AifpLxbbVn3Mv5NpS7vt_EMMpk4QV7sfQE8bu2F5juClMsO2Jfc3gHak8EZgSDEW_1S"
  },
  {
    id: "Buzos",
    name: "Buzos Premium",
    description: "Interiores cepillados y caídas relajadas contemporáneas.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuccRgdDgKX2hcrKJPbyCr18sMF_DlupT62NjYj1zPGIiUjGmFLzdOOxXXGsNmgHtP-ocjjjT7uqW6tJlReoF_dBzk8Munm73zYXRxMUlPy98qTtDiJKt2IRz_bVqImH1dRi8V0UW85Wma32M6Py2LnLkst0uKYBq6g4kVkH7sDvFLABh1AjysDY2CHFJ7qcbkMZH5Jis_w1duwVb_Xj07pvDpjhivM0S4rnVX4KdWIr0Oy30pq9gcZMVxgBrBw0y90cbTlTLuBHzJ"
  },
  {
    id: "Sweaters",
    name: "Sweaters y Punto",
    description: "Lanas vírgenes heritage y tejidos envolventes de cachemira.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAX1XdiOZ8sFaM3RzDxzJOU9y4Bprn_wsuadRpfoqdm5SPoED6GRQtTVQBEejaQV8C2uO0vecGCFNhjFWWTZzibi_tmGffUn73npYif2TtesqOInASMiCK5Wim_0tlCGUJwLzTQHpPGBzqjBZm1eVVMaAC65zojh32zJftd8njJDSsCV_SCbHY0czaOTClmw5CEGZZZxgPkn3S8Ad1TYDv4bWiXdrT0gYSCD42LPb_5NV4jPHY9ooFZ2HxvVBv6K7IS2gIqgxa5zfvm"
  },
  {
    id: "Camperas",
    name: "Camperas y Cuero",
    description: "Abrigos utilitarios y cazadoras icónicas vintage.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCO52TXoQhIrqH86zc8zkwcWpKQjF5SBJx8Yx8RKfwh0W7r5GC1-tyiA8Ax-uqkLbH6wE86mtoVupi_HLwMbeX9411XuzdcCVBWF7qCJZbO5nBOzd937QsPQX7nbAdY3d53RTW5j16Q0m21Oq65R0gB6T-stO0AxrHHEHD3cOINGzAkhoQFvVFhWBldQSdcehRDzgi98yqkQQmcE3RJMEI3xfoe6QPwQdPKrGBTAyrO0TmcJOE3Qh1IRlxJXDXkcELpBgwSJ-KU-1on"
  },
  {
    id: "Pantalones",
    name: "Pantalones Sastreros",
    description: "Pliegues impecables y cortes modernos en lanas y linos.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDfta6rKYzDtLXfpjCBvH9XddcjYqnyLYyixistUgn52FNRkqVYZfBsD1YFyrHJ067Mtd_P5x5xxiF3tG_kq9WMoriorgU5iAWeY9-msAwuJo4dg_WDjASLuILWQjwH4Bhf_iv1e5d00Hdh3Wd1Q1DE7x3axJUDF1zod9fIlmkov9kMblWbEbtyx6k-OVa5xQoBGHTlMnxgLu_zY4kJA0VO0ORTgHD1PTJKjzjUamFJ5u1Izs0iHT1AYXZCojsb14QiDXowSwP0AgAJ"
  },
  {
    id: "Accesorios",
    name: "Accesorios de Archivo",
    description: "La puntada final: bolsos de cuero, bufandas y joyería vintage.",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC67mpDjcinpPQKCNfd3gRbDjPx33JF9wDknGDpgTtAVvWbikmKz4aUgsKpIAItewu-mwfH6RNAgFZZ_TXyOzaFYVXo0_zWTsNkMxaZAXadee863KLzqtsIpQAbvN8OBB94aSCP6mtgWJlOVjMcIi_Y-_3KB7WWYXoHW_HV8seAH-DWV3LVtlBDHbH9gOLvRAhRUDr-Mo0mjvHGqVMiB9fCmuibk4Z0ximUa2LAlZOc1vUC1uKCqWnSNHggXuutrr-AAlJ_9Gae8MzZ"
  }
];

export function enrichProduct(p: Product): Product {
  const images = p.images && p.images.length > 0 ? p.images : [p.image, p.hoverImage].filter(Boolean);
  const colorsAvailable = p.colorsAvailable && p.colorsAvailable.length > 0 ? p.colorsAvailable : 
    (p.category === "Jeans" ? ["Índigo Crudo", "Lavado Vintage", "Negro Profundo"] :
     p.category === "Sweaters" ? ["Gris Carbón", "Verde Bosque", "Beige Arena"] :
     p.category === "Camisas" ? ["Blanco Puro", "Celeste", "Crema Seda"] :
     p.category === "Remeras" ? ["Blanco Roto", "Negro Pesado", "Hueso"] :
     p.category === "Buzos" ? ["Negro Deportivo", "Gris Sport", "Beige Relajado"] :
     ["Negro", "Blanco", "Gris"]);

  // Create variants combinations
  const variants = p.variants && p.variants.length > 0 ? p.variants : [];
  if (variants.length === 0) {
    let index = 1;
    p.sizeAvailable.forEach(size => {
      colorsAvailable.forEach(color => {
        variants.push({
          id: `${p.id}-${index++}`,
          size,
          color,
          stock: Math.floor(Math.random() * 12) + 2 // 2 to 13 items in stock
        });
      });
    });
  }

  const seo = p.seo || {
    metaTitle: `${p.name} - Prenda de Archivo | KeVICIO`,
    metaDescription: p.description.substring(0, 155) + "...",
    slug: p.name.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")
  };

  const homepagePosition = p.homepagePosition || (
    p.id === "10" ? "Homepage Hero" :
    (p.id === "2" || p.id === "12" || p.id === "13" || p.id === "15") ? "Featured Products" :
    p.id === "1" ? "New Arrivals" :
    (p.id === "5" || p.id === "7") ? "Seasonal Collection" :
    (p.id === "4" || p.id === "6") ? "Best Sellers" :
    p.id === "9" ? "Promotions" :
    p.id === "14" ? "Clearance" :
    "Recommended Products"
  );

  const season = p.season || (
    (p.id === "5" || p.id === "7") ? "Autumn" :
    (p.id === "1" || p.id === "10" || p.id === "13") ? "Winter" :
    "All Seasons"
  );

  const displayPriority = p.displayPriority !== undefined ? p.displayPriority : (
    p.id === "10" ? 1 :
    p.id === "13" ? 1 : p.id === "2" ? 2 : p.id === "12" ? 3 : p.id === "15" ? 4 :
    p.id === "1" ? 1 :
    p.id === "7" ? 1 : p.id === "5" ? 2 :
    p.id === "4" ? 1 : p.id === "6" ? 2 :
    p.id === "9" ? 1 :
    p.id === "14" ? 1 :
    p.id === "11" ? 1 : p.id === "8" ? 2 : p.id === "3" ? 3 :
    10
  );

  const visibleInStore = p.visibleInStore !== undefined ? p.visibleInStore : true;
  const visibleOnHomepage = p.visibleOnHomepage !== undefined ? p.visibleOnHomepage : true;
  const visibleInSearch = p.visibleInSearch !== undefined ? p.visibleInSearch : true;
  const showInCollections = p.showInCollections !== undefined ? p.showInCollections : true;

  return {
    ...p,
    images,
    colorsAvailable,
    variants,
    seo,
    homepagePosition,
    season,
    displayPriority,
    visibleInStore,
    visibleOnHomepage,
    visibleInSearch,
    showInCollections
  };
}

const RAW_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Jersey de Lana Heritage",
    price: 340,
    category: "Sweaters",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuccRgdDgKX2hcrKJPbyCr18sMF_DlupT62NjYj1zPGIiUjGmFLzdOOxXXGsNmgHtP-ocjjjT7uqW6tJlReoF_dBzk8Munm73zYXRxMUlPy98qTtDiJKt2IRz_bVqImH1dRi8V0UW85Wma32M6Py2LnLkst0uKYBq6g4kVkH7sDvFLABh1AjysDY2CHFJ7qcbkMZH5Jis_w1duwVb_Xj07pvDpjhivM0S4rnVX4KdWIr0Oy30pq9gcZMVxgBrBw0y90cbTlTLuBHzJ",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuAX1XdiOZ8sFaM3RzDxzJOU9y4Bprn_wsuadRpfoqdm5SPoED6GRQtTVQBEejaQV8C2uO0vecGCFNhjFWWTZzibi_tmGffUn73npYif2TtesqOInASMiCK5Wim_0tlCGUJwLzTQHpPGBzqjBZm1eVVMaAC55zojh32zJftd8njJDSsCV_SCbHY0czaOTClmw5CEGZZZxgPkn3S8Ad1TYDv4bWiXdrT0gYSCD42LPb_5NV4jPHY9ooFZ2HxvVBv6K7IS2gIqgxa5zfvm",
    description: "Jersey de cuello alto gris carbón de punto grueso confeccionado con lana virgen italiana de primera calidad al 100%. Un peso sustancial y una caída refinada que destaca la herencia artesanal de la confección.",
    isNew: true,
    sizeAvailable: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "2",
    name: "Denim Índigo Crudo",
    price: 220,
    category: "Jeans",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDKEpprK1VcPFuDF2UOoCZZVo8gZadu5ll0CQnMbjmV5EIal8GQDqJd8c1p-3ShPFGtY_7YftoMirveoFQ1j3ZmnSmmUa_gOBBsgWDrERr2pGp4x9pkwNL-yOSv1BWi9rXFYzj72w-txqIy-vdvicG4kLjWTfPapBBb-8ZJNvnOLecdDMnfg_-NzZMux4lmOEliGtmmVSlXNLpYInwTmYn6V9M7SSz1tvqAZkF--76gw5TZrSxJ3LV6BZ3ThyprFfmQwGC5dzLahNj5",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH",
    description: "Vaqueros de pierna ancha y talle alto en denim índigo crudo genuino de telar selvedge. Su tejido sin lavar ofrece una estética limpia, arquitectónica y sumamente estructurada.",
    sizeAvailable: ["S", "M", "L", "XL"]
  },
  {
    id: "3",
    name: "Camisa de Popelina Estructurada",
    price: 195,
    category: "Camisas",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBb4PSUE0rR4F3B82XA7nFay41j6VhNI867Zm5pqaj0bmBxh8tfFvb7jXtmGR65vJnHw_cL2BgZXN93uc4CDzObwK2a-GzlG2Kko36NzzLvKTX_KRvDr3MB1bc1tg7zWlSye_T47SM4idRHu0Y-MaZ__sbbayRK7E-x2lmY2W8mCBqaq2yInrGhyj097qpHknS1kOF6DrwT1AifpLxbbVn3Mv5NpS7vt_EMMpk4QV7sfQE8bu2F5juClMsO2Jfc3gHak8EZgSDEW_1S",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuC67mpDjcinpPQKCNfd3gRbDjPx33JF9wDknGDpgTtAVvWbikmKz4aUgsKpIAItewu-mwfH6RNAgFZZ_TXyOzaFYVXo0_zWTsNkMxaZAXadee863KLzqtsIpQAbvN8OBB94aSCP6mtgWJlOVjMcIi_Y-_3KB7WWYXoHW_HV8seAH-DWV3LVtlBDHbH9gOLvRAhRUDr-Mo0mjvHGqVMiB9fCmuibk4Z0ximUa2LAlZOc1vUC1uKCqWnSNHggXuutrr-AAlJ_9Gae8MzZ",
    description: "Camisa blanca impecable y oversize de popelina de algodón de doble cabo. Mangas voluminosas de corte arquitectónico que brindan un aire contemporáneo y sofisticado.",
    sizeAvailable: ["XS", "S", "M", "L"]
  },
  {
    id: "4",
    name: "Camiseta de Algodón Pesado",
    price: 85,
    category: "Remeras",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDR7vGgObfWNF-lgZ8qR6FCPgd6DYEpHMPmHmLNPLjoPISbe50fjX0N3PgJ0OABrDQESEDrv6gAy5hlnVKb2TdwSSLLOp7KWhzRO5FxqoB0tmHoAGIy2VjKvMAAbwZ3roVgj7CZT9qk07hsGCXpnf0j_CW0yF8iT5YxnrymC1VmUQK-o01SiaNN0dpl0mVZ2F19_Tc1HmkmgXWfEao8wuD9UDC2WesBAtgfx7IAcW1eHhbjr3hloo5sx47C8nuKUQ3eMJXIldgy6pF8",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBb4PSUE0rR4F3B82XA7nFay41j6VhNI867Zm5pqaj0bmBxh8tfFvb7jXtmGR65vJnHw_cL2BgZXN93uc4CDzObwK2a-GzlG2Kko36NzzLvKTX_KRvDr3MB1bc1tg7zWlSye_T47SM4idRHu0Y-MaZ__sbbayRK7E-x2lmY2W8mCBqaq2yInrGhyj097qpHknS1kOF6DrwT1AifpLxbbVn3Mv5NpS7vt_EMMpk4QV7sfQE8bu2F5juClMsO2Jfc3gHak8EZgSDEW_1S",
    description: "Básico de lujo absoluto. Camiseta de algodón peinado de 280g/m² en tonalidad blanco roto/hueso. Silueta boxy moderna con hombro caído y costuras planas reforzadas.",
    sizeAvailable: ["XS", "S", "M", "L", "XL", "XXL"]
  },
  {
    id: "5",
    name: "Cárdigan Envolvente de Cachemira",
    price: 480,
    category: "Sweaters",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAX1XdiOZ8sFaM3RzDxzJOU9y4Bprn_wsuadRpfoqdm5SPoED6GRQtTVQBEejaQV8C2uO0vecGCFNhjFWWTZzibi_tmGffUn73npYif2TtesqOInASMiCK5Wim_0tlCGUJwLzTQHpPGBzqjBZm1eVVMaAC65zojh32zJftd8njJDSsCV_SCbHY0czaOTClmw5CEGZZZxgPkn3S8Ad1TYDv4bWiXdrT0gYSCD42LPb_5NV4jPHY9ooFZ2HxvVBv6K7IS2gIqgxa5zfvm",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuccRgdDgKX2hcrKJPbyCr18sMF_DlupT62NjYj1zPGIiUjGmFLzdOOxXXGsNmgHtP-ocjjjT7uqW6tJlReoF_dBzk8Munm73zYXRxMUlPy98qTtDiJKt2IRz_bVqImH1dRi8V0UW85Wma32M6Py2LnLkst0uKYBq6g4kVkH7sDvFLABh1AjysDY2CHFJ7qcbkMZH5Jis_w1duwVb_Xj07pvDpjhivM0S4rnVX4KdWIr0Oy30pq9gcZMVxgBrBw0y90cbTlTLuBHzJ",
    description: "Cárdigan largo drapeado sin botones, elaborado con cachemira de Mongolia de hilado fino doble en color verde bosque. Ofrece una sensación sumamente suave y una pátina cálida muy elegante.",
    sizeAvailable: ["S", "M", "L"]
  },
  {
    id: "6",
    name: "Pantalón de Lana Sastreado",
    price: 290,
    category: "Pantalones",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDfta6rKYzDtLXfpjCBvH9XddcjYqnyLYyixistUgn52FNRkqVYZfBsD1YFyrHJ067Mtd_P5x5xxiF3tG_kq9WMoriorgU5iAWeY9-msAwuJo4dg_WDjASLuILWQjwH4Bhf_iv1e5d00Hdh3Wd1Q1DE7x3axJUDF1zod9fIlmkov9kMblWbEbtyx6k-OVa5xQoBGHTlMnxgLu_zY4kJA0VO0ORTgHD1PTJKjzjUamFJ5u1Izs0iHT1AYXZCojsb14QiDXowSwP0AgAJ",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBZAQIqhhSs3zhPxz8voSEPBgbVf_SY7X7IwhCKc-xAX7F1qU-T1nzSRTTKsR-LzZMFAi6RHpKSTyfrdVVmf5ev9tjIYTLwTmed7xvnVbkRKXwG6Eccmapzha7yDNnHIAjyA6yiTMT5ULykRatNqmLPl7a8Vs4ko3Wyvc7LItpFoSkw2o5fDth3pvWCQ18mPctqIUwXTZICRWKDEjKYuH9rgiBLA8-vBiUPwYoJ7GhlQVLib1K0XN56AbO6Xiig2vfGzpPm9yoGe0D0",
    description: "Pantalón sastrero de lana fría negra. Confeccionado por sastres tradicionales, presenta una raya frontal marcada de cuchillo y tiro medio para una figura impecable.",
    sizeAvailable: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "7",
    name: "Cazadora Trucker de Archivo",
    price: 310,
    category: "Camperas",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCO52TXoQhIrqH86zc8zkwcWpKQjF5SBJx8Yx8RKfwh0W7r5GC1-tyiA8Ax-uqkLbH6wE86mtoVupi_HLwMbeX9411XuzdcCVBWF7qCJZbO5nBOzd937QsPQX7nbAdY3d53RTW5j16Q0m21Oq65R0gB6T-stO0AxrHHEHD3cOINGzAkhoQFvVFhWBldQSdcehRDzgi98yqkQQmcE3RJMEI3xfoe6QPwQdPKrGBTAyrO0TmcJOE3Qh1IRlxJXDXkcELpBgwSJ-KU-1on",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH",
    description: "Chaqueta denim vaquera inspirada en los patrones de archivo del siglo pasado. Presenta lavados decolorados suaves y terminaciones envejecidas a mano que simulan la pátina natural del paso del tiempo.",
    sizeAvailable: ["S", "M", "L", "XL"]
  },
  {
    id: "8",
    name: "Camisola de Seda Fluida",
    price: 150,
    category: "Camisas",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBn2dxm4T25AqGdxF-YnQIbHDDTWOrq1g2-MGwcZiQQafGLtbNXF31m3blMNSvqx2NeFlD3q0YIMIHEGD3JMKDNz4hBofcqna_xbJ9bkLgJi_KkCVqUzwLFfeVh0Uwpqf8eKz2A5LNvI71qwkWe-5jxkuruQ4fhsYXS8rzEbfW_pVjvS_fJz0yaApxZyhHOCmrlr3fhfZNZQW3jS72UsLFSWat65vo4UzQcGyW5bmRmguMXN3_V9dCS6lomwhtLeIuWiU71D34lHeC2",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuC67mpDjcinpPQKCNfd3gRbDjPx33JF9wDknGDpgTtAVvWbikmKz4aUgsKpIAItewu-mwfH6RNAgFZZ_TXyOzaFYVXo0_zWTsNkMxaZAXadee863KLzqtsIpQAbvN8OBB94aSCP6mtgWJlOVjMcIi_Y-_3KB7WWYXoHW_HV8seAH-DWV3LVtlBDHbH9gOLvRAhRUDr-Mo0mjvHGqVMiB9fCmuibk4Z0ximUa2LAlZOc1vUC1uKCqWnSNHggXuutrr-AAlJ_9Gae8MzZ",
    description: "Camisola fina y sofisticada de satén de seda fluida color champán. Diseñada con tirantes extrafinos ajustables y escote drapeado relajado para un fuerte contraste minimalista.",
    sizeAvailable: ["XS", "S", "M", "L"]
  },
  {
    id: "9",
    name: "Aviadora de Pelo Años 80",
    price: 840,
    discountPrice: 750,
    category: "Camperas",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDH-TjDqDaJ48Mpf0Vm6eRuGTO8UzKR4JZ0o8WslyD7zHs9Cg_HeqBfn45s5YTGo9rFx7UYSzvAFDxlVVBGGvDO2rn3woO0EwcIU1LT8-dvjzEn56jkZL6iMft7cNcxUsQ8gHNvj838PnuOMjOl1szHpeTqUyNk2cWfig1qVQegUX-aQC9BSOTgNg7Izi-W1bFnrycjMKZNeWOThQfaVnmJns56drBRvPK4Tuj3WFKMSQ4Jz1ri4h3XUx67WY5mBFvJaBsC7KJJ6QRv",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuAW1ar8ehVWxwkxARsxJ6RCaF9a2qLH74IFVZLeft7jB_RzlXNGHhUz5LNmIvawVcT8GRjwZ0BBHxjbiVkX_phM1uwpYzizcwphCnTWiTfUYGfw8RF9W9XBT98o6rH7q6qJa5w7VS2Gg5buW_jilvW15lS1Z2JmObu0OI-viVKRORtZZisVbwGFs3PBcVx6Trdl9Ke3AcOBJxe2q2Kq__qMIk1xCNO_bzwOKeZsYmplytwiY1mj7IfVbV8uPcuV6ILoXxpmf_BwFtYO",
    description: "PIEZA ÚNICA • TALLA S/M. Abrigo aviador pesado de piel curtida natural y cuero desgastado, con interior denso y acogedor en pelo natural de oveja. Una obra de herencia impecable de la década de 1980.",
    isNew: true,
    isSale: true,
    sizeAvailable: ["S", "M"]
  },
  {
    id: "10",
    name: "Abrigo de Lana Italiana",
    price: 420,
    category: "Abrigos",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBZAQIqhhSs3zhPxz8voSEPBgbVf_SY7X7IwhCKc-xAX7F1qU-T1nzSRTTKsR-LzZMFAi6RHpKSTyfrdVVmf5ev9tjIYTLwTmed7xvnVbkRKXwG6Eccmapzha7yDNnHIAjyA6yiTMT5ULykRatNqmLPl7a8Vs4ko3Wyvc7LItpFoSkw2o5fDth3pvWCQ18mPctqIUwXTZICRWKDEjKYuH9rgiBLA8-vBiUPwYoJ7GhlQVLib1K0XN56AbO6Xiig2vfGzpPm9yoGe0D0",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDfta6rKYzDtLXfpjCBvH9XddcjYqnyLYyixistUgn52FNRkqVYZfBsD1YFyrHJ067Mtd_P5x5xxiF3tG_kq9WMoriorgU5iAWeY9-msAwuJo4dg_WDjASLuILWQjwH4Bhf_iv1e5d00Hdh3Wd1Q1DE7x3axJUDF1zod9fIlmkov9kMblWbEbtyx6k-OVa5xQoBGHTlMnxgLu_zY4kJA0VO0ORTgHD1PTJKjzjUamFJ5u1Izs0iHT1AYXZCojsb14QiDXowSwP0AgAJ",
    description: "Abrigo cruzado estructurado en sarga de lana pesada gris marengo. Cuello sastre de solapas amplias y bolsillos profundos con solapa, brindando porte e insolación perfecta contra el frío.",
    isNew: true,
    sizeAvailable: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "11",
    name: "Blusa de Seda de Archivo",
    price: 285,
    category: "Camisas",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC67mpDjcinpPQKCNfd3gRbDjPx33JF9wDknGDpgTtAVvWbikmKz4aUgsKpIAItewu-mwfH6RNAgFZZ_TXyOzaFYVXo0_zWTsNkMxaZAXadee863KLzqtsIpQAbvN8OBB94aSCP6mtgWJlOVjMcIi_Y-_3KB7WWYXoHW_HV8seAH-DWV3LVtlBDHbH9gOLvRAhRUDr-Mo0mjvHGqVMiB9fCmuibk4Z0ximUa2LAlZOc1vUC1uKCqWnSNHggXuutrr-AAlJ_9Gae8MzZ",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBb4PSUE0rR4F3B82XA7nFay41j6VhNI867Zm5pqaj0bmBxh8tfFvb7jXtmGR65vJnHw_cL2BgZXN93uc4CDzObwK2a-GzlG2Kko36NzzLvKTX_KRvDr3MB1bc1tg7zWlSye_T47SM4idRHu0Y-MaZ__sbbayRK7E-x2lmY2W8mCBqaq2yInrGhyj097qpHknS1kOF6DrwT1AifpLxbbVn3Mv5NpS7vt_EMMpk4QV7sfQE8bu2F5juClMsO2Jfc3gHak8EZgSDEW_1S",
    description: "Blusa clásica fluida color crema elaborada íntegramente con seda morera. Puños abotonados con botones de nácar natural seleccionados individualmente.",
    sizeAvailable: ["S", "M", "L"]
  },
  {
    id: "12",
    name: "Denim Vintage para Mujer",
    price: 250,
    category: "Jeans",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-0oywEh5_LouK-KQk2yykOkXotj-3eOsLSlbPLVSHgsQQwQZcKY6i45jciMKnfM_ddLq5YqL_KrdouLEU7NWmzdUBcI60UoyNTNxkP7bnNs9h62gEya3yrFY7TcCGzO2NdXx4YDV01ALZqgV2jUkBaRTEc5-GjTAqj9SDH4z9FPQt8-t4w655Yz4OhmSbirE8XbqJHB-tW5GhMhi8nB6YkNt5nZVVCr-hBamBbnXgbmrP73nK-2uIHCYSyrf8Glzebsj39iZFHGaH",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDKEpprK1VcPFuDF2UOoCZZVo8gZadu5ll0CQnMbjmV5EIal8GQDqJd8c1p-3ShPFGtY_7YftoMirveoFQ1j3ZmnSmmUa_gOBBsgWDrERr2pGp4x9pkwNL-yOSv1BWi9rXFYzj72w-txqIy-vdvicG4kLjWTfPapBBb-8ZJNvnOLecdDMnfg_-NzZMux4lmOEliGtmmVSlXNLpYInwTmYn6V9M7SSz1tvqAZkF--76gw5TZrSxJ3LV6BZ3ThyprFfmQwGC5dzLahNj5",
    description: "Vaqueros de mezclilla clásica rígida vintage, seleccionados por su excelente degradación de tono añil y robustez de costura. Pieza imprescindible del guardarropa inteligente.",
    isNew: true,
    sizeAvailable: ["S", "M", "L"]
  },
  {
    id: "13",
    name: "Gabardina de Lana Clásica",
    price: 1450,
    category: "Abrigos",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAW1ar8ehVWxwkxARsxJ6RCaF9a2qLH74IFVZLeft7jB_RzlXNGHhUz5LNmIvawVcT8GRjwZ0BBHxjbiVkX_phM1uwpYzizcwphCnTWiTfUYGfw8RF9W9XBT98o6rH7q6qJa5w7VS2Gg5buW_jilvW15lS1Z2JmObu0OI-viVKRORtZZisVbwGFs3PBcVx6Trdl9Ke3AcOBJxe2q2Kq__qMIk1xCNO_bzwOKeZsYmplytwiY1mj7IfVbV8uPcuV6ILoXxpmf_BwFtYO",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuA53cKPA-g7JQC0sY5dDmF9w2TmUFFYaVUnXFOuFZvUdR_4zK2bKopmnxmx2mzKONBBFmag4E_8n5AiMgfh7i04icEupic7YXUw3WI_vpgFcj3wPFlS1unCJNhUCgexblipCYj0sSyqiNfOxJY6UoGA9yHx7gOXgak5Os4L8IjrJovKD42CgnQ7f1bZTjk0-qWo3Et6_MYUdG-JIByMyE_YzzSKVng59Fy1RTGsjt9RxSgzI4D-FXYe87NumHRszUh1DZYavtK27VTD",
    description: "Una silueta de archivo reimaginada para el armario moderno. Esta gabardina está meticulosamente confeccionada con lana virgen de primera calidad al 100%. Cuenta con solapas tradicionales para la lluvia, cinturón desmontable y hebillas forradas de cuero.",
    isNew: true,
    sizeAvailable: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "14",
    name: "Buzo Oversize de Archivo",
    price: 180,
    category: "Buzos",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuccRgdDgKX2hcrKJPbyCr18sMF_DlupT62NjYj1zPGIiUjGmFLzdOOxXXGsNmgHtP-ocjjjT7uqW6tJlReoF_dBzk8Munm73zYXRxMUlPy98qTtDiJKt2IRz_bVqImH1dRi8V0UW85Wma32M6Py2LnLkst0uKYBq6g4kVkH7sDvFLABh1AjysDY2CHFJ7qcbkMZH5Jis_w1duwVb_Xj07pvDpjhivM0S4rnVX4KdWIr0Oy30pq9gcZMVxgBrBw0y90cbTlTLuBHzJ",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDR7vGgObfWNF-lgZ8qR6FCPgd6DYEpHMPmHmLNPLjoPISbe50fjX0N3PgJ0OABrDQESEDrv6gAy5hlnVKb2TdwSSLLOp7KWhzRO5FxqoB0tmHoAGIy2VjKvMAAbwZ3roVgj7CZT9qk07hsGCXpnf0j_CW0yF8iT5YxnrymC1VmUQK-o01SiaNN0dpl0mVZ2F19_Tc1HmkmgXWfEao8wuD9UDC2WesBAtgfx7IAcW1eHhbjr3hloo5sx47C8nuKUQ3eMJXIldgy6pF8",
    description: "Sudadera de cuello redondo con costuras caídas y tacto de lana de algodón peinado. Confección robusta inspirada en las siluetas noventeras deportivas de gama alta.",
    sizeAvailable: ["S", "M", "L", "XL"]
  },
  {
    id: "15",
    name: "Tote de Cuero Escultural",
    price: 1100,
    category: "Accesorios",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC67mpDjcinpPQKCNfd3gRbDjPx33JF9wDknGDpgTtAVvWbikmKz4aUgsKpIAItewu-mwfH6RNAgFZZ_TXyOzaFYVXo0_zWTsNkMxaZAXadee863KLzqtsIpQAbvN8OBB94aSCP6mtgWJlOVjMcIi_Y-_3KB7WWYXoHW_HV8seAH-DWV3LVtlBDHbH9gOLvRAhRUDr-Mo0mjvHGqVMiB9fCmuibk4Z0ximUa2LAlZOc1vUC1uKCqWnSNHggXuutrr-AAlJ_9Gae8MzZ",
    hoverImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDKEpprK1VcPFuDF2UOoCZZVo8gZadu5ll0CQnMbjmV5EIal8GQDqJd8c1p-3ShPFGtY_7YftoMirveoFQ1j3ZmnSmmUa_gOBBsgWDrERr2pGp4x9pkwNL-yOSv1BWi9rXFYzj72w-txqIy-vdvicG4kLjWTfPapBBb-8ZJNvnOLecdDMnfg_-NzZMux4lmOEliGtmmVSlXNLpYInwTmYn6V9M7SSz1tvqAZkF--76gw5TZrSxJ3LV6BZ3ThyprFfmQwGC5dzLahNj5",
    description: "Bolso tote esculpido en piel de vacuno premium de curtido vegetal con grabado de grano fino y estructura rígida de inspiración geométrica.",
    isNew: true,
    sizeAvailable: ["Única"]
  }
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map(enrichProduct);

export const BENEFITS = [
  {
    id: "shipping",
    icon: "local_shipping",
    title: "Envíos a todo el país",
    description: "Envío exprés de cortesía para todos los pedidos nacionales superiores a 200€."
  },
  {
    id: "returns",
    icon: "assignment_return",
    title: "Cambios y devoluciones gratis",
    description: "Dispones de 30 días para realizar cambios de talla o devoluciones sin costo alguno."
  },
  {
    id: "security",
    icon: "verified_user",
    title: "Pagos 100% seguros",
    description: "Pasarela cifrada SSL de extremo a extremo con soporte de Apple Pay, Visa y Mastercard."
  },
  {
    id: "installments",
    icon: "credit_card",
    title: "Cuotas sin interés",
    description: "Financia tus compras exclusivas de archivo en hasta 3 y 6 cuotas mensuales sin cargo adicional."
  },
  {
    id: "custom",
    icon: "support_agent",
    title: "Atención personalizada",
    description: "Asesoramiento de estilismo y soporte VIP mediante canales directos de WhatsApp o email."
  }
];
