import type { Booking, Outcome } from "./bookings";

const databaseName = "sahidoctor-codex";
const storeName = "demo";
const listKey = "appointments";
let database: Promise<IDBDatabase> | undefined;

function open() {
  if (!database) {
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onsuccess = () => {
        const connection = request.result;
        connection.onversionchange = () => {
          connection.close();
          database = undefined;
        };
        resolve(connection);
      };
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      database = undefined;
      throw error;
    });
  }
  return database;
}

export async function readAppointments(): Promise<Booking[]> {
  const connection = await open();
  return new Promise((resolve, reject) => {
    const request = connection.transaction(storeName, "readonly").objectStore(storeName).get(listKey);
    request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
    request.onerror = () => reject(request.error);
  });
}

export async function transactAppointments(update: (current: Booking[]) => Outcome): Promise<Outcome> {
  const connection = await open();
  return new Promise((resolve, reject) => {
    const transaction = connection.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.get(listKey);
    let outcome: Outcome;
    request.onsuccess = () => {
      try {
        outcome = update(Array.isArray(request.result) ? request.result : []);
        if (outcome.ok) store.put(outcome.bookings, listKey);
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    };
    transaction.oncomplete = () => resolve(outcome);
    transaction.onabort = () => reject(transaction.error ?? new Error("Booking transaction was interrupted."));
  });
}
