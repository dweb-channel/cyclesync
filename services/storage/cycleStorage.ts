import { CycleEvent } from '../../types';
import { STORAGE_KEYS } from '../../constants/cycle.constants';
import { getDB, isIndexedDBAvailable } from './db';
import { getFromLocalStorage, saveToLocalStorage } from './localStorageHelper';

const getEventsFromLS = () => getFromLocalStorage<CycleEvent[]>(STORAGE_KEYS.EVENTS, []);
const saveEventsToLS = (events: CycleEvent[]) => saveToLocalStorage(STORAGE_KEYS.EVENTS, events);

export async function getAllEvents(): Promise<CycleEvent[]> {
  if (!isIndexedDBAvailable()) {
    console.warn('IndexedDB not available, using localStorage fallback');
    return getEventsFromLS();
  }

  try {
    const db = await getDB();
    return await db.getAll('events');
  } catch (e) {
    console.warn('IndexedDB read failed, using localStorage fallback:', e);
    return getEventsFromLS();
  }
}

export async function saveEvents(events: CycleEvent[]): Promise<void> {
  if (!isIndexedDBAvailable()) {
    saveEventsToLS(events);
    return;
  }

  try {
    const db = await getDB();
    const tx = db.transaction('events', 'readwrite');

    // Clear existing and add all
    await tx.store.clear();
    for (const event of events) {
      await tx.store.put(event);
    }

    await tx.done;
  } catch (e) {
    console.warn('IndexedDB write failed, using localStorage fallback:', e);
    saveEventsToLS(events);
  }
}

export async function addEvent(event: CycleEvent): Promise<void> {
  if (!isIndexedDBAvailable()) {
    const events = getEventsFromLS();
    events.push(event);
    saveEventsToLS(events);
    return;
  }

  try {
    const db = await getDB();
    await db.put('events', event);
  } catch (e) {
    console.warn('IndexedDB add failed:', e);
    const events = getEventsFromLS();
    events.push(event);
    saveEventsToLS(events);
  }
}

export async function deleteEventsByDate(date: string): Promise<void> {
  if (!isIndexedDBAvailable()) {
    const events = getEventsFromLS().filter(e => e.date !== date);
    saveEventsToLS(events);
    return;
  }

  try {
    const db = await getDB();
    const allEvents = await db.getAllFromIndex('events', 'by-date', date);
    const tx = db.transaction('events', 'readwrite');
    for (const event of allEvents) {
      await tx.store.delete(event.id);
    }
    await tx.done;
  } catch (e) {
    console.warn('IndexedDB delete failed:', e);
    const events = getEventsFromLS().filter(e => e.date !== date);
    saveEventsToLS(events);
  }
}
