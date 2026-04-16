import { format } from 'date-fns';

/**
 * @purpose Date formatting utility
 */
export function formatDate(timestamp) {
  if (!timestamp) return '';
  
  // Handle Firestore Timestamp
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  
  return format(date, 'MMM dd, yyyy');
}
