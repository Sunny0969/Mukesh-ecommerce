# Topical Authority Map — Souvenir Handicraft Shop

## Pillar → Cluster → Supporting structure

### Pillar 1: Cleaning & Homecare
- **URL:** `/shop?category=cleaning-homecare`
- **Primary KW:** buy cleaning products online Pakistan
- **Secondary:** disinfectant, dishwash, bathroom cleaner, Harpic price
- **Intent:** Commercial / Transactional | **Funnel:** MOFU–BOFU
- **Format:** Category pillar + FAQ + price list
- **Internal links out:** laundry, soaps-handwashes, tissues
- **Links in:** Home, blog (home care guides), NotFound categories
- **Clusters:**
  - `/shop?category=laundry` — detergents, fabric care
  - `/shop?category=soaps-handwashes` — hand hygiene
  - `/shop?category=tissues` — paper products
- **Supporting:** FAQ schema (12+ Qs in `categorySeoContent`), pillar guide in `pillarGuideContent.js`

### Pillar 2: Rice & Staples
- **URL:** `/shop?category=rice`
- **Primary KW:** basmati rice online Pakistan
- **Secondary:** rice 5kg price, sella rice, biryani rice
- **Clusters:** pulses, oil-ghee, spices-sauces, flour
- **Supporting:** Pillar guide (cooking, storage), price list, MOFU blog “Rice buying guide”

### Pillar 3: Tea & Coffee
- **URL:** `/shop?category=tea-coffee`
- **Primary KW:** tea coffee online Pakistan
- **Clusters:** beverages, breakfast, snacks-confectionary
- **Supporting:** Pillar guide, caffeine FAQ, blog “Chai vs coffee”

### Pillar 4: Hair & Personal Care
- **URL:** `/shop?category=hair-care`
- **Primary KW:** hair care products online Pakistan
- **Clusters:** personal-care, soaps-handwashes
- **Supporting:** Existing long FAQ block, comparison H2s in SEO content

### Pillar 5: Milk & Dairy
- **URL:** `/shop?category=milk-dairy`
- **Primary KW:** milk dairy delivery Pakistan
- **Clusters:** breakfast, beverages, dessert-baking-essentials

### Pillar 6: Fresh & Protein
- **URL:** `/shop?category=fruits-vegetables` + `/shop?category=chicken-meat`
- **Primary KW:** fresh groceries delivery Hyderabad
- **Clusters:** frozen, jar-canned-foods

### Pillar 7: Baby & Family
- **URL:** `/shop?category=baby-care`
- **Primary KW:** baby care products online Pakistan
- **Clusters:** personal-care, tissues

### Pillar 8: Pet Care
- **URL:** `/shop?category=pet-care`
- **Clusters:** pet-electric-clippers, leashes-harnesses (specialty slugs)

### Pillar 9: Lifestyle / Tech (secondary pillar)
- **URLs:** `3d-printers`, `screen-protectors`, fashion-related slugs
- **Priority:** Low until inventory depth improves

### Pillar 10: Blog (informational hub)
- **URL:** `/blog`
- **Clusters:** `/blog/:slug` by category (Care, Tech, Home, Fashion, Beauty)
- **Supporting:** Article + HowTo + FAQ JSON-LD on detail pages

---

## Page-level mapping (implementation status)

| Page | Primary KW | Format | Content status |
|------|------------|--------|----------------|
| `/` | online shopping Pakistan | Home + categories | Meta optimized (`pageSeo.js`) |
| `/shop` | shop online Pakistan | Listing | Breadcrumb schema |
| `/shop?category=*` | buy [category] online | Pillar listing | SEO block + FAQs + 3 pillar guides live |
| `/shop/:slug` | [product name] price | PDP | Product + Review schema |
| `/blog` | lifestyle tips Pakistan | Hub | Indexable |
| `/blog/:slug` | [article headline] | Article | Article/FAQ/HowTo schema |
| `/brands` | brands shop | Navigational | Add meta (future) |
| 404 | — | Utility | noindex + search + logging |

---

## Semantic completeness checklist (per pillar)

- [x] Definition / category intro  
- [x] Benefits / why shop  
- [x] How-to / usage (pillar guides for 3 categories)  
- [x] FAQ (category SEO + schema)  
- [x] Price signals (price list tables)  
- [ ] Comparison tables (expand MOFU)  
- [x] Internal links pillar ↔ cluster  
- [x] CTA (shop links in guides)  

---

## Internal linking graph (simplified)

```
Home ──► Shop ──► Category pillars ──► Cluster categories
                └──► Product PDPs
Blog ──► Category pillars + PDPs (destinationUrl in posts)
Pillar pages ──► Related departments (seoInternalLinks.js)
```

---

*Implementation files: `categorySeoContent.js`, `pillarGuideContent.js`, `seoInternalLinks.js`, `CategoryShopSeo.js`.*
