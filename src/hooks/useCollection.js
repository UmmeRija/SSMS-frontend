import { useEffect, useState } from 'react';
import { getCollection, subscribe } from '../data/db';

// Reads a collection from the local db and keeps it in sync with any writes
// made elsewhere in the app (services call notify() after every mutation).
export function useCollection(name) {
  const [rows, setRows] = useState(() => getCollection(name));

  useEffect(() => {
    const unsub = subscribe(() => setRows(getCollection(name)));
    return unsub;
  }, [name]);

  return rows;
}
