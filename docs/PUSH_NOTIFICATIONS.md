# Web Push Notifications

Browser push for price drops (wishlist), new products in favorite categories, order updates, deals, and seller/staff activity.

## 1. Generate VAPID keys

```bash
cd backend
node scripts/generate-vapid-keys.js
```

Add output to:

- `backend/.env` — `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
- `frontend/.env.local` — `REACT_APP_VAPID_PUBLIC_KEY` (same public key)

Optional:

```
SERVICE_WORKER_PATH=/service-worker.js
REACT_APP_SERVICE_WORKER_PATH=/service-worker.js
```

Restart backend and frontend after setting env vars.

## 2. Architecture

| Layer | Files |
|-------|--------|
| Frontend hook | `frontend/src/hooks/useNotifications.js` |
| UI button | `frontend/src/components/NotificationPermissionButton.js` |
| Service worker | `frontend/public/service-worker.js` |
| API client | `frontend/src/api/notifications.js` |
| Backend routes | `backend/routes/notifications.js` |
| Send service | `backend/services/pushNotificationService.js` |
| Models | `UserPushSubscription`, `NotificationLog`, `UserNotificationPreferences` |

MongoDB collections are created automatically by Mongoose (equivalent to `user_subscriptions` + `notification_logs`).

## 3. API endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/notifications/vapid-public-key` | Public | VAPID public key |
| GET | `/api/notifications/status` | JWT | Subscription status |
| POST | `/api/notifications/subscribe` | JWT | Save push subscription |
| POST | `/api/notifications/unsubscribe` | JWT | Deactivate subscription(s) |
| GET/PATCH | `/api/notifications/preferences` | JWT | Favorite categories & toggles |
| POST | `/api/notifications/send-notification` | Admin | Test send to one user |

Rate limit: 100 writes/min per IP on subscribe/unsubscribe/preferences/send.

## 4. Event hooks (already wired)

| Event | Trigger | Function |
|-------|---------|----------|
| Price drop | `PUT /api/products/:id` when price decreases | `notifyPriceChange` → wishlist users |
| New product | `POST /api/products` when published | `notifyNewProduct` → users with category in preferences |
| Order status | Admin order status change | `notifyOrderStatus` → order owner |

### Optional integrations

**Deals / flash sales** — call from admin or cron:

```js
const { notifyDealInCategory } = require('../services/pushNotificationService');
await notifyDealInCategory(categoryId, 'Flash sale', '20% off wooden trays', '/wooden-handicrafts');
```

**Seller / staff activity** — when a staff product is approved:

```js
const { notifySellerActivity } = require('../services/pushNotificationService');
await notifySellerActivity(staffUserId, 'product_approved', { url: '/staff/products' });
```

**Bulk price adjust** — after `bulkProductAdjust`, loop products and call `notifyPriceChange` if price dropped.

## 5. User preferences

Users opt into category alerts via `PATCH /api/notifications/preferences`:

```json
{
  "favoriteCategoryIds": ["<categoryObjectId>"],
  "priceAlertsEnabled": true,
  "orderUpdatesEnabled": true,
  "dealsEnabled": true
}
```

Price alerts use the **wishlist** (no separate watchlist table).

## 6. Testing checklist

- [ ] Chrome / Edge / Firefox desktop — enable, receive test push via admin `send-notification`
- [ ] Permission **granted** — bell shows active state; subscription saved in DB
- [ ] Permission **denied** — button disabled with tooltip
- [ ] Refresh page — still subscribed (`GET /status`)
- [ ] Unsubscribe — endpoint marked `isActive: false`, browser unsubscribed
- [ ] Lower product price — wishlist users get push
- [ ] Create published product — users following category get push
- [ ] Change order status — customer gets push
- [ ] Invalid subscription (410) — marked inactive on next send
- [ ] iOS Safari 16.4+ / Android Chrome — real device test (HTTPS required in production)

## 7. Production deployment

- [ ] HTTPS on storefront (required for service workers & push)
- [ ] Same VAPID public key in Railway backend + Hostinger build env
- [ ] `FRONTEND_URL` set on backend (notification click URLs)
- [ ] `service-worker.js` deployed in site root (`public/` → build output)
- [ ] Restart backend after env changes
- [ ] Rebuild frontend after `REACT_APP_VAPID_PUBLIC_KEY` change
- [ ] Monitor `NotificationLog` collection for failed sends
- [ ] Do not commit `.env` with private VAPID key

## 8. Security notes

- Subscribe/unsubscribe require valid JWT (`req.authUserId`)
- Subscription object validated (endpoint + p256dh + auth)
- Admin-only test send endpoint
- CSRF: API uses Bearer JWT (not cookie-only for these routes)
