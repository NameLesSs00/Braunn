# Real-Time SignalR Architecture

This document explains the real-time WebSocket / SignalR layer implemented in [app/src/services/signalr.service.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/services/signalr.service.ts).

---

## 1. Overview & Singleton Service

`signalRService` is a singleton instance of `SignalRService` built on `@microsoft/signalr`. It manages a persistent connection to the backend `NotificationHub` to push real-time operational events (primarily Preventive Maintenance and Maintenance Request alerts) to the frontend without polling.

---

## 2. Hub Connection & Authentication

- **Hub Endpoint Resolution (`getPossibleHubUrls`)**:
  1. Uses `import.meta.env.VITE_NOTIFICATION_HUB_URL` if configured in environment variables.
  2. Defaults to `https://brun-pms-backend.runasp.net/api/hubs/notifications`.
- **JWT Bearer Token Injection**:
  - Uses `accessTokenFactory: () => getAccessToken() || ''` from [authUtils.ts](file:///c:/Users/VIP/Desktop/work/Braun/app/src/shared/utils/authUtils.ts).
  - If no access token is present when `startConnection()` is called, the connection attempt is skipped cleanly.
- **Automatic Reconnect Policy**:
  - Backoff schedule: `0ms`, `2000ms`, `5000ms`, `10000ms`, and `30000ms` thereafter.
- **Connection States (`SignalRConnectionState`)**:
  - `'Connected' | 'Disconnected' | 'Reconnecting'`
  - Components can subscribe to state transitions via `signalRService.subscribeStateChange(handler)`.

---

## 3. Subscribed Hub Events & Payload Schema

The service listens to three server-to-client hub event names for forward and backward compatibility:
1. `PreventiveMaintenanceRequestCreated`
2. `PreventiveMaintenanceNotification`
3. `MaintenanceRequestCreated`

### Notification Payload Interface
```ts
export interface PreventiveMaintenanceRequestNotification {
  planId: number;
  itemName: string;
  scheduledDate: string;
  requestStatus: string;
  preventiveMaintenanceRequestId: number;
  message: string;
}
```

### Consumer Subscription Pattern
Components or layouts subscribe via:
```ts
const unsubscribe = signalRService.subscribePreventiveMaintenanceRequestCreated((notification) => {
  // Dispatch Redux action, show toast notification, or play alert sound
});
```
Returning the cleanup callback removes the handler from `requestCreatedHandlers`.
