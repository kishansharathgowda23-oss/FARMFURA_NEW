import admin from 'firebase-admin';

function readServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }
  return null;
}

export function getFirebaseAdmin() {
  if (admin.apps.length) return admin;

  const serviceAccount = readServiceAccount();
  if (!serviceAccount) return null;

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  return admin;
}

export async function verifyFirebaseIdToken(idToken) {
  const firebaseAdmin = getFirebaseAdmin();
  if (!firebaseAdmin) {
    throw new Error('Firebase Admin is not configured on the server.');
  }
  return firebaseAdmin.auth().verifyIdToken(idToken);
}
