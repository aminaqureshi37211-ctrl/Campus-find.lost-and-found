import { createContext, useContext, useState } from 'react';
import { CATEGORY_IMAGE_KEY } from '../utils/itemImages';
import { claimReference, makeId } from '../utils/helpers';
import { seedClaims, seedItems, seedNotifications } from '../utils/seedData';
import { STORAGE_KEYS, loadCollection, writeStorage } from '../utils/storage';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

function buildNotification(userId, type, title, message, link = '/') {
  return {
    id: makeId('ntf'),
    userId,
    type,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

export function DataProvider({ children }) {
  const { currentUser, users } = useAuth();

  const [items, setItems] = useState(() => loadCollection(STORAGE_KEYS.ITEMS, seedItems));
  const [claims, setClaims] = useState(() => loadCollection(STORAGE_KEYS.CLAIMS, seedClaims));
  const [notifications, setNotifications] = useState(() =>
    loadCollection(STORAGE_KEYS.NOTIFICATIONS, seedNotifications),
  );

  function persistItems(nextItems) {
    const result = writeStorage(STORAGE_KEYS.ITEMS, nextItems);
    if (result.ok) setItems(nextItems);
    return result.ok;
  }

  function persistClaims(nextClaims) {
    const result = writeStorage(STORAGE_KEYS.CLAIMS, nextClaims);
    if (result.ok) setClaims(nextClaims);
    return result.ok;
  }

  function persistNotifications(nextNotifications) {
    const result = writeStorage(STORAGE_KEYS.NOTIFICATIONS, nextNotifications);
    if (result.ok) setNotifications(nextNotifications);
    return result.ok;
  }

  // ---------- Items ----------

  function addItem(type, data) {
    if (!currentUser) {
      return { ok: false, error: 'Please log in before reporting an item.' };
    }

    const now = new Date().toISOString();
    const newItem = {
      id: makeId(type === 'lost' ? 'lost' : 'found'),
      type,
      name: data.name.trim(),
      category: data.category,
      description: data.description.trim(),
      location: data.location,
      date: data.date,
      image: data.image || '',
      imageKey: data.imageKey || CATEGORY_IMAGE_KEY[data.category] || 'default',
      status: 'active',
      reporterId: currentUser.id,
      reporterName: currentUser.fullName,
      reporterEmail: currentUser.email,
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
    };

    if (!persistItems([newItem, ...items])) {
      return {
        ok: false,
        error: 'The report could not be saved because browser storage is full. Try a smaller image.',
      };
    }

    const recipients = users.filter((user) => user.role === 'student' && user.id !== currentUser.id);
    const newNotifications = recipients.map((user) =>
      buildNotification(
        user.id,
        'new_item',
        `New ${type} item reported`,
        type === 'found'
          ? `${currentUser.fullName} found a ${newItem.name} at ${newItem.location}. Think it might be yours?`
          : `${currentUser.fullName} lost a ${newItem.name} near ${newItem.location}. Have you seen it?`,
        `/items/${newItem.id}`,
      ),
    );
    if (newNotifications.length > 0) {
      persistNotifications([...newNotifications, ...notifications]);
    }

    return { ok: true, item: newItem };
  }

  function updateItem(itemId, updates) {
    if (!currentUser) {
      return { ok: false, error: 'Please log in to edit a report.' };
    }
    const existing = items.find((item) => item.id === itemId);
    if (!existing) {
      return { ok: false, error: 'This listing no longer exists. It may have been removed.' };
    }
    const isAdmin = currentUser.role === 'admin';
    if (!isAdmin && existing.reporterId !== currentUser.id) {
      return { ok: false, error: 'You can only edit reports that you created.' };
    }

    const now = new Date().toISOString();
    const updated = {
      ...existing,
      name: updates.name !== undefined ? updates.name.trim() : existing.name,
      category: updates.category !== undefined ? updates.category : existing.category,
      description: updates.description !== undefined ? updates.description.trim() : existing.description,
      location: updates.location !== undefined ? updates.location : existing.location,
      date: updates.date !== undefined ? updates.date : existing.date,
      updatedAt: now,
    };

    if (updates.image !== undefined) {
      updated.image = updates.image;
      updated.imageKey = updates.imageKey || CATEGORY_IMAGE_KEY[updated.category] || existing.imageKey || 'default';
    }

    const statusChanged = updates.status && updates.status !== existing.status;
    if (statusChanged) {
      updated.status = updates.status;
      updated.resolvedAt = updates.status === 'resolved' ? now : null;
    }

    const nextItems = items.map((item) => (item.id === itemId ? updated : item));
    if (!persistItems(nextItems)) {
      return { ok: false, error: 'The changes could not be saved because browser storage is full.' };
    }

    if (statusChanged && existing.reporterId !== currentUser.id) {
      const notification = buildNotification(
        existing.reporterId,
        'report_update',
        updated.status === 'resolved' ? 'Item marked as returned' : 'Report reopened',
        updated.status === 'resolved'
          ? `Your report for "${updated.name}" has been marked as returned.`
          : `Your report for "${updated.name}" is active again and visible to the campus community.`,
        '/profile',
      );
      persistNotifications([notification, ...notifications]);
    }

    return { ok: true, item: updated };
  }

  function deleteItem(itemId) {
    if (!currentUser) {
      return { ok: false, error: 'Please log in to delete a report.' };
    }
    const existing = items.find((item) => item.id === itemId);
    if (!existing) {
      return { ok: false, error: 'This listing has already been removed.' };
    }
    const isAdmin = currentUser.role === 'admin';
    if (!isAdmin && existing.reporterId !== currentUser.id) {
      return { ok: false, error: 'You can only delete reports that you created.' };
    }

    const nextItems = items.filter((item) => item.id !== itemId);
    if (!persistItems(nextItems)) {
      return { ok: false, error: 'The report could not be deleted. Please try again.' };
    }

    const nextClaims = claims.filter((claim) => claim.itemId !== itemId);
    if (nextClaims.length !== claims.length) {
      persistClaims(nextClaims);
    }

    const itemLink = `/items/${itemId}`;
    let nextNotifications = notifications.filter((notification) => notification.link !== itemLink);
    if (isAdmin && existing.reporterId !== currentUser.id) {
      nextNotifications = [
        buildNotification(
          existing.reporterId,
          'report_update',
          'Report removed by admin',
          `Your report for "${existing.name}" was removed after an admin review. Contact Student Services if you need help.`,
          '/profile',
        ),
        ...nextNotifications,
      ];
    }
    if (nextNotifications.length !== notifications.length) {
      persistNotifications(nextNotifications);
    }

    return { ok: true };
  }

  // ---------- Claims ----------

  function submitClaim(itemId, message) {
    if (!currentUser) {
      return { ok: false, error: 'Please log in before submitting a claim.' };
    }
    if (currentUser.role === 'admin') {
      return { ok: false, error: 'Admin accounts review claims and cannot submit them.' };
    }

    const item = items.find((entry) => entry.id === itemId);
    if (!item) {
      return { ok: false, error: 'This item is no longer listed.' };
    }
    if (item.status !== 'active') {
      return { ok: false, error: 'This item has already been returned to its owner.' };
    }
    if (item.reporterId === currentUser.id) {
      return { ok: false, error: 'You cannot claim an item that you reported yourself.' };
    }

    const duplicate = claims.find(
      (claim) =>
        claim.itemId === itemId &&
        claim.claimantId === currentUser.id &&
        (claim.status === 'pending' || claim.status === 'approved'),
    );
    if (duplicate) {
      return {
        ok: false,
        error: `You already have a ${duplicate.status} claim for this item. Track it on the My Claims page.`,
      };
    }

    let reference = claimReference();
    while (claims.some((claim) => claim.reference === reference)) {
      reference = claimReference();
    }

    const now = new Date().toISOString();
    const kind = item.type === 'found' ? 'ownership' : 'found_report';
    const claim = {
      id: makeId('claim'),
      itemId,
      claimantId: currentUser.id,
      claimantName: currentUser.fullName,
      claimantEmail: currentUser.email,
      kind,
      message: message.trim(),
      status: 'pending',
      reference,
      createdAt: now,
      updatedAt: now,
      reviewedAt: null,
      reviewedBy: null,
      adminNote: '',
    };

    if (!persistClaims([claim, ...claims])) {
      return { ok: false, error: 'Your claim could not be saved. Please try again.' };
    }

    const label = kind === 'ownership' ? 'an ownership claim' : 'a found-item response';
    const admins = users.filter((user) => user.role === 'admin');
    const newNotifications = [
      ...admins.map((admin) =>
        buildNotification(
          admin.id,
          'claim_new',
          'New claim awaiting review',
          `${currentUser.fullName} submitted ${label} for "${item.name}".`,
          '/admin?tab=claims',
        ),
      ),
      buildNotification(
        currentUser.id,
        'claim_submitted',
        'Claim submitted successfully',
        `Your ${kind === 'ownership' ? 'claim' : 'found-item response'} for "${item.name}" is pending admin review. Reference: ${reference}.`,
        '/claims',
      ),
    ];
    persistNotifications([...newNotifications, ...notifications]);

    return { ok: true, claim };
  }

  function reviewClaim(claimId, decision, note = '') {
    if (!currentUser || currentUser.role !== 'admin') {
      return { ok: false, error: 'Only campus admins can review claims.' };
    }
    const claim = claims.find((entry) => entry.id === claimId);
    if (!claim) {
      return { ok: false, error: 'This claim no longer exists.' };
    }
    if (claim.status !== 'pending') {
      return { ok: false, error: 'This claim has already been reviewed.' };
    }
    const item = items.find((entry) => entry.id === claim.itemId);
    if (!item) {
      return { ok: false, error: 'The related item listing could not be found.' };
    }

    const approved = decision === 'approved';
    const now = new Date().toISOString();
    const cleanNote = String(note || '').trim().slice(0, 300);
    const finalNote = cleanNote
      ? cleanNote
      : approved
        ? 'Ownership verified. The Student Centre will share collection details.'
        : 'Ownership could not be verified. Contact Student Services if you need help.';

    const reviewedClaim = {
      ...claim,
      status: decision,
      reviewedAt: now,
      reviewedBy: currentUser.id,
      adminNote: finalNote,
      updatedAt: now,
    };

    const otherPending = approved
      ? claims.filter(
          (entry) => entry.itemId === claim.itemId && entry.id !== claim.id && entry.status === 'pending',
        )
      : [];

    const nextClaims = claims.map((entry) => {
      if (entry.id === claim.id) return reviewedClaim;
      if (approved && otherPending.some((other) => other.id === entry.id)) {
        return {
          ...entry,
          status: 'rejected',
          reviewedAt: now,
          reviewedBy: currentUser.id,
          adminNote: `"${item.name}" was returned to another student, so this claim was closed.`,
          updatedAt: now,
        };
      }
      return entry;
    });

    if (!persistClaims(nextClaims)) {
      return { ok: false, error: 'The claim decision could not be saved. Please try again.' };
    }

    let updatedItem = null;
    if (approved) {
      updatedItem = {
        ...item,
        status: 'resolved',
        resolvedAt: now,
        updatedAt: now,
      };
      const nextItems = items.map((entry) => (entry.id === item.id ? updatedItem : entry));
      if (!persistItems(nextItems)) {
        return { ok: false, error: 'The claim was approved, but the item status could not be updated.' };
      }
    }

    const newNotifications = [
      buildNotification(
        claim.claimantId,
        'claim_update',
        approved ? 'Claim approved' : 'Claim not approved',
        approved
          ? `Your claim for "${item.name}" was approved. Note: ${finalNote}`
          : `Your claim for "${item.name}" was not approved. Note: ${finalNote}`,
        '/claims',
      ),
    ];

    if (approved) {
      otherPending.forEach((other) => {
        newNotifications.push(
          buildNotification(
            other.claimantId,
            'claim_update',
            'Claim closed',
            `"${item.name}" has been returned to another student, so your claim was closed.`,
            '/claims',
          ),
        );
      });
      newNotifications.push(
        buildNotification(
          item.reporterId,
          'report_update',
          'Item marked as returned',
          `Your report for "${item.name}" is now marked as returned. Thank you for helping!`,
          '/profile',
        ),
      );
    }

    persistNotifications([...newNotifications, ...notifications]);
    return { ok: true, item: updatedItem, claim: reviewedClaim };
  }

  // ---------- Notifications ----------

  function markNotificationRead(notificationId) {
    if (!currentUser) return false;
    const nextNotifications = notifications.map((notification) =>
      notification.id === notificationId && notification.userId === currentUser.id
        ? { ...notification, read: true }
        : notification,
    );
    return persistNotifications(nextNotifications);
  }

  function markAllNotificationsRead() {
    if (!currentUser) return false;
    const nextNotifications = notifications.map((notification) =>
      notification.userId === currentUser.id ? { ...notification, read: true } : notification,
    );
    return persistNotifications(nextNotifications);
  }

  // ---------- Profile and demo helpers ----------

  function sendWelcomeNotification(user) {
    if (!user) return;
    const firstName = user.fullName.split(' ')[0];
    const notification = buildNotification(
      user.id,
      'welcome',
      'Welcome to CampusFind',
      `Hi ${firstName}! Report lost items, browse found items and track your claims from one simple dashboard.`,
      '/dashboard',
    );
    persistNotifications([notification, ...notifications]);
  }

  function syncUserReferences(updatedUser) {
    if (!updatedUser) return;
    const nextItems = items.map((item) =>
      item.reporterId === updatedUser.id
        ? { ...item, reporterName: updatedUser.fullName, reporterEmail: updatedUser.email }
        : item,
    );
    persistItems(nextItems);

    const nextClaims = claims.map((claim) =>
      claim.claimantId === updatedUser.id
        ? { ...claim, claimantName: updatedUser.fullName, claimantEmail: updatedUser.email }
        : claim,
    );
    persistClaims(nextClaims);
  }

  function resetDemoData() {
    if (!currentUser || currentUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can reset the demo data.' };
    }
    const nextItems = seedItems();
    const nextClaims = seedClaims();
    const nextNotifications = seedNotifications();
    if (!persistItems(nextItems)) {
      return { ok: false, error: 'The demo data could not be reset because browser storage is unavailable.' };
    }
    persistClaims(nextClaims);
    persistNotifications(nextNotifications);
    return { ok: true };
  }

  const myNotifications = currentUser
    ? notifications
        .filter((notification) => notification.userId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    : [];

  const unreadCount = myNotifications.filter((notification) => !notification.read).length;
  const pendingClaimsCount = claims.filter((claim) => claim.status === 'pending').length;

  const value = {
    items,
    claims,
    notifications,
    myNotifications,
    unreadCount,
    pendingClaimsCount,
    addItem,
    updateItem,
    deleteItem,
    submitClaim,
    reviewClaim,
    markNotificationRead,
    markAllNotificationsRead,
    sendWelcomeNotification,
    syncUserReferences,
    resetDemoData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used inside a DataProvider');
  }
  return context;
}
