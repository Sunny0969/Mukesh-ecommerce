# Keyword Map — Souvenir Handicraft Shop

**Niche:** Online grocery & lifestyle ecommerce (Pakistan), delivery from Hyderabad (Citizen Colony).  
**Seed sources:** `homeCategoriesSeed.js`, `categorySeoContent.js`, product routes, meta defaults in `utils/seo.js`.

---

## Core seed keywords (from codebase)

| Seed | Source |
|------|--------|
| online shopping Pakistan | Home meta, brand |
| Souvenir Handicraft Shop | Brand |
| buy groceries online Hyderabad | Geo + category mix |
| cleaning homecare Pakistan | `cleaning-homecare` |
| hair care shampoo Pakistan | `hair-care` |
| basmati rice price Pakistan | `rice` |
| tea coffee online | `tea-coffee` |
| milk dairy delivery | `milk-dairy` |
| laundry detergent Pakistan | `laundry` |
| pet food online Pakistan | `pet-care` |

---

## Keyword table (organized)

| Keyword | Intent | Funnel | Priority | LSI / co-occurring terms |
|---------|--------|--------|----------|---------------------------|
| buy groceries online Pakistan | Transactional | BOFU | High | doorstep delivery, cash on delivery, fresh produce, Karachi Lahore Islamabad |
| online shop Hyderabad | Navigational | MOFU | High | Citizen Colony, Al Meeran Town, fast delivery |
| cleaning products online Pakistan | Commercial | MOFU | High | Dettol, Harpic, dishwash, disinfectant, mop, sponge |
| best basmati rice brand Pakistan | Commercial | MOFU | High | sella rice, daal chawal, biryani rice, 5kg rice price |
| tea bags price Pakistan | Transactional | BOFU | Medium | chai, Lipton, green tea, karak chai |
| instant coffee Pakistan | Transactional | BOFU | Medium | Nescafe, coffee sachets, morning coffee |
| hair oil for growth Pakistan | Informational | TOFU | Medium | coconut oil, rosemary oil, anti hair fall shampoo |
| how to clean granite countertop | Informational | TOFU | Medium | pH neutral cleaner, marble safe, kitchen surfaces |
| which toilet cleaner best for stains | Question | TOFU | Medium | Harpic, Domex, bleach gel, hard water |
| laundry powder vs liquid | Informational | MOFU | Low | front load, top load, stain removal |
| baby diapers online Pakistan | Transactional | BOFU | High | Pampers, baby care, newborn essentials |
| frozen food delivery near me | Transactional | BOFU | Medium | frozen paratha, nuggets, ready to cook |
| spices online Pakistan | Transactional | BOFU | Medium | garam masala, red chilli, turmeric, shan masala |
| pet food price Pakistan | Commercial | MOFU | Medium | dog food, cat food, pet treats |
| 3D printer price Pakistan | Commercial | MOFU | Low | filament, PLA, desktop printer |
| screen protector mobile | Transactional | BOFU | Low | tempered glass, phone accessories |
| handicraft souvenirs Pakistan | Transactional | BOFU | High | Kashmiri shawl, artisan gifts, cultural crafts |
| rozana online grocery (legacy copy on Home) | Navigational | MOFU | Low | rebrand to Souvenir Handicraft |

---

## Short-tail transactional (BOFU)

- buy [category] online Pakistan  
- [product name] price in Pakistan  
- order [brand] delivery Hyderabad  
- shop [category] near me  
- cheap [category] deals Pakistan  

---

## Long-tail informational (TOFU / MOFU)

- how to store rice without insects Pakistan  
- best dishwashing liquid for greasy pots  
- guide to choosing ghee vs cooking oil  
- tea vs coffee caffeine Pakistan lifestyle  
- complete baby care shopping list new parents  
- frozen vegetables vs fresh nutrition  
- how to use toilet gel sticks correctly  

---

## Question-based keywords

- What is the best rice for biryani in Pakistan?  
- How often should I disinfect bathroom taps?  
- Which shampoo is good for oily hair in humid weather?  
- Where to buy original cleaning brands online?  
- When does [store] deliver to Hyderabad?  
- Why is my laundry detergent not dissolving?  

---

## Untapped low-competition opportunities (gaps)

| Opportunity | Why untapped | Target page |
|-------------|--------------|-------------|
| grocery delivery Citizen Colony Hyderabad | Hyper-local, low SERP competition | Home + footer NAP |
| buy spices sauces online Hyderabad | Competitors focus national only | `/shop?category=spices-sauces` |
| original Harpic price Pakistan 2026 | Price-intent, thin affiliate pages | Cleaning category + blog |
| basmati rice 10kg home delivery | Pack-size long-tail | `/shop?category=rice` |
| pet electric clipper Pakistan | Niche SKU in catalog | `/shop?category=pet-electric-clippers` |
| stationery party supplies wholesale | B2B-ish long-tail | stationery category |
| handicraft shop Hyderabad online | Brand + geo align | Home, About (future) |

---

## LSI clusters by topic

**Cleaning & homecare:** hygiene, disinfect, kitchen cleaner, bathroom tiles, air freshener, pest control, Mortein, Vim, sponge, bleach safety  

**Rice & staples:** basmati, sella, pulses, daal, biryani, meal prep, grain storage, fortified rice  

**Tea & coffee:** chai culture, karak, green tea antioxidants, instant coffee, caffeine, morning routine  

**Hair care:** scalp, dandruff, sulfate-free, conditioner, oil massage, humidity frizz  

---

## Priority rollout

1. **High:** Category BOFU pages (cleaning, rice, tea-coffee, milk-dairy, personal-care) + Home + Product PDPs  
2. **Medium:** Blog guides (Care, Home, Tech) + FAQ schema pages  
3. **Low:** Specialty electronics/3D printer SKUs until inventory depth grows  

---

*Maintained with codebase in `frontend/src/data/categorySeoContent.js`, `pillarGuideContent.js`, and `utils/pageSeo.js`.*
