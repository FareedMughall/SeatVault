# SeatVault Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **PII Isolation**: `users/{userId}` stores zero PII (`email`, `phone`, `address`). Private contact/KYC data lives strictly in `users/{userId}/private/{docId}`, readable and writable only by `request.auth.uid == userId`.
2. **Verified Write Gate**: All mutations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Free Gift Price Integrity**: If `listingType == 'free_gift'`, `priceUsd` MUST be `0`.
4. **Escrow State Integrity**: Escrow orders start strictly in `'held_in_escrow'` (paid) or `'active_sharing'` (free gift). Once an order reaches terminal state `'released'` or `'refunded'`, `escrowStatus` is permanently locked.
5. **Relational Master Gate**: Subcollection messages under `conversations/{conversationId}/messages/{messageId}` fetch the parent conversation via `get()` and enforce participant membership (`buyerId` or `sellerId`). Replies under `forumPosts/{postId}/replies/{replyId}` verify the parent post exists and is `'published'`.
6. **Temporal Integrity**: All `createdAt` on create and `updatedAt` on update MUST strictly equal `request.time`.
7. **Secure List Queries**: No blanket `allow list: if isSignedIn();` on private collections. Orders, conversations, and price alerts strictly enforce `resource.data` participant ownership.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Listing**: Creating a listing with extra ghost key `"isFeaturedAdmin": true`.
2. **Identity Spoofing on Listing**: Creating a listing where `sellerId` does not match `request.auth.uid`.
3. **PII Cross-User Read**: Authenticated User B attempting `get` on `/users/userA/private/info`.
4. **Privilege Escalation on Profile**: User attempting to update `verifiedLevel` to `'pro_merchant'` or inflate `ratingAvg` to `5.0`.
5. **Free Gift Price Manipulation**: Creating a `listingType: 'free_gift'` listing with `priceUsd: 25`.
6. **Terminal Escrow State Tampering**: Attempting to change an order from `escrowStatus: 'released'` back to `'disputed'` or `'refunded'`.
7. **Unauthorized Escrow Release**: Seller attempting to set `escrowStatus: 'released'` on their own order (only buyer may release escrow).
8. **ID Poisoning**: Writing a listing or order with a 500-character document ID containing invalid characters (`../inject`).
9. **Client Timestamp Spoofing**: Creating a listing or message with a backdated client timestamp (`createdAt != request.time`).
10. **Orphaned Review Forgery**: Creating a review referencing a non-existent `orderId` or an order where `buyerId != request.auth.uid`.
11. **Conversation Snooping**: User C attempting to list or read messages inside `conversations/{convId}/messages/{msgId}` where User C is neither `buyerId` nor `sellerId`.
12. **Blanket Order Scraping**: Authenticated user running an unfiltered list query against `/orders` without matching `buyerId == uid` or `sellerId == uid`.
